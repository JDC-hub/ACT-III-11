import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Act2AscensionId,
  Act3AscensionId,
  ActiveMercenaryTracker,
  AutoSalvageRule,
  CauldronBuffId,
  CharacterDrawer,
  ContinentDef,
  DailyBountyMetric,
  DungeonDifficulty,
  DungeonId,
  EquipSlot,
  FamiliarSkillNodeId,
  GameState,
  GearItem,
  GearSubstatId,
  HeroClassId,
  HeroGender,
  LoadoutPreset,
  MaterialBag,
  NavTab,
  RaidFactionId,
  Rarity,
  ArmyCorpsId,
  ArmyCorpsRole,
  CorpsDeployPlacement,
  RegimentRole,
  SettlementDef,
  SpecialPrayerTargetClass,
  StageDef,
  TownThreatState,
  TrainingBatch,
  TroopCounts,
  TroopDispatchMission,
  TroopPatrolAssignment,
  TroopTier,
  TroopUnitId,
} from './types/game';
import {
  ACT2_ASCENSIONS,
  ACT3_ASCENSIONS,
  CAULDRON_BREWS,
  CHAPTER1_STORY_LOOT_TABLE,
  CONTINENT_POTION_INGREDIENTS,
  ContinentIngredientKey,
  FAMILIARS,
  getAvailableFamiliars,
  isAct3Familiar,
  FAMILIAR_EGG_DEW_SINGLE,
  FAMILIAR_EGG_DEW_TEN,
  FAMILIAR_EGG_PITY_CAP,
  FORTUNE_CHEST_GOLD_SINGLE,
  FORTUNE_CHEST_GOLD_TEN,
  FORTUNE_CHEST_XP_PER_LEVEL,
  FROSTCROWN_HARD_STAGE,
  FROSTCROWN_TRIAL_STAGE,
  GEAR_CATALOG,
  GEAR_SHARD_CRAFT_COST,
  HERO_CLASSES,
  LEGENDARY_PLUS_RARITIES,
  MAX_HUB_UPGRADE_LEVEL,
  getAct2UnlockStatus,
  getGearSetDisplayName,
  getMaxFamiliarLevel,
  getMaxHeroLevel,
  getMaxRankIndex,
  getMaxSkillLevel,
  getMaxSkillRarity,
  getMaxSlotLevel,
  MAX_MATERIAL_SWEEPS_PER_DAY,
  MAX_GATHER_TOOL_USES,
  GATHER_REFILL_ENERGY_COST,
  GATHER_REFILL_USES_GAIN,
  getActiveGatherSource,
  ACT1_OVERFLOW_CARRYOVER_EXP_CAP,
  OVERFLOW_ACT2_EXCHANGE_OPTIONS,
  OVERFLOW_EXCHANGE_OPTIONS,
  OVERFLOW_EXP_STEP,
  hasAetherisUnlocked,
  hasTerravoraUnlocked,
  isDefendableSettlement,
  isAct1FinaleCleared,
  PELAGOS_BOSS_TRIAL_STAGES,
  PELAGOS_PROMO_MATERIALS,
  PROLOGUE_STORY_LOOT_TABLE,
  PelagosPromoMaterialKey,
  RARITY_CONFIG,
  getActiveDailyBounties,
  getActiveQuests,
  getDailyBonusChestReward,
  getEffectiveDailyKey,
  RARITY_ORDER,
  RANK_TIERS,
  SEAL_SHARD_COST,
  SKILLS,
  SKILL_MAX_STARS,
  SPECIAL_SEAL_SHARD_COST,
  STAGES,
  MYTHIC_PLUS_RARITIES,
  STONE_DUNGEON_STAGES,
  SUBSTAT_LOCK_TOKEN_COST,
  SUBSTAT_LOCKED_REROLL_GOLD_COST,
  SUBSTAT_POOL,
  SUBSTAT_REROLL_GOLD_COST,
  SUBSTAT_REROLL_TOKEN_COST,
  TERRAVORA_BOSS_TRIAL_STAGES,
  WOOD_DUNGEON_STAGES,
  autoEquipBestGear,
  autoEquipBestSkills,
  canAffordGearUpgrade,
  canEquipGear,
  canHeroUseSkill,
  computeHeroStats,
  createGearItem,
  createGearItemFromSet,
  createInitialState,
  getAct3StarterUltimate,
  getDefaultSkillRarity,
  getDefaultSkillsForClass,
  getExpForNextLevel,
  getGearPower,
  getHubUpgradeCost,
  getNextSkillRarity,
  getRankPromotionCost,
  getSkillAscendShardCost,
  getSkillAscensionCost,
  getSkillMinRarity,
  getSkillStarShardCost,
  getSlotUpgradeCost,
  getSkillUpgradeEssenceCost,
  getSkillUpgradeGoldCost,
  getSmugglerStockWindow,
  getTerravoraStoryRoster,
  getTodayDayKey,
  getWagonIncomeSummary,
  getEncounterRecommendedPower,
  getEnemyStatsForEncounter,
  getEnemyStatsForLevel,
  inferEnemyLevelFromPower,
  isHubConquered,
  isPrologueCleared,
  isUpgradeableHubTier,
  migrateLegacyGearItem,
  rerollGearSubstats,
  resolveStagePotionIngredientKey,
  rollLootFromTable,
  rollTerravoraCampaignGear,
  rollTerravoraDungeonGear,
} from './data/gameData';
import { getAetherisStoryRoster } from './data/aetherisRosters';
import {
  ALL_RELICS,
  MAX_RELIC_STARS,
  RELIC_BY_ID,
  RELIC_CRAFT_DUST_COST,
  RELIC_MAX_DUPE_DUST,
  RELIC_PITY_EPIC,
  RELIC_PITY_LEGENDARY,
  RELIC_PITY_MYTHIC,
  RELIC_PULL_GOLD_BY_VAULT,
  RELIC_SHARD_ASSEMBLY_COST,
  RelicRarity,
  computeRelicAndSetBonuses,
  getMaxRelicSlotLevel,
  getRelicSlotUpgradeCost,
  getRelicStarUpgradeShardCost,
  getUnlockedRelicSlotCount,
  migrateLegacyCuriosToRelics,
  normalizeRelicLoadoutState,
  rollRelicVaultPullOutcome,
} from './data/relicData';
import {
  getFamiliarNodeRank,
  getFamiliarSkillCost,
  getFamiliarSkillTree,
  getFamiliarTrainCost,
  isFamiliarMilestoneUnlocked,
  isFamiliarNodeUnlocked,
} from './data/familiarData';
import { getCorpsScavengeMultipliers } from './data/troopResourceZones';
import {
  createOutpostDispatch,
  type OutpostDispatchTemplate,
  type RovingEncounterDef,
} from './data/phase4Systems';
import {
  calculateOfflineExpeditionReport,
  rollThreeFloorBlessings,
  type FloorBlessingDef,
} from './data/phase5Systems';
import {
  MythicSetsAndGemsPanel,
  LoadoutPresetStrip,
  type GemEnhanceResult,
  type GemEnhanceTarget,
} from './components/Phase2LoadoutAndGems';
import {
  EARTH_BORN_GEMS,
  formatGemRoman,
  formatGemToken,
  getGemEnhanceInfo,
  getWeaponGemSocketCount,
  normalizeGemToken,
  parseGemToken,
} from './data/phase2Systems';
import {
  FamiliarEvolutionAndBondCard,
  RelicWishlistBar,
  TroopFormationSelector,
} from './components/Phase3Panels';
import { getFamiliarEvolutionStage } from './data/phase3Systems';
import { Phase4WorldActivitiesPanel } from './components/Phase4OutpostDrawer';
import {
  FloorBlessingPickerModal,
  OfflineExpeditionReportModal,
} from './components/Phase5Modals';
import {
  buildFactionWarBattleStage,
  computeWarTroopBreakdown,
  createFactionWar,
  resolveWarWaveAfterBattle,
  type WarDecisionOption,
} from './data/factionWarData';
import { FactionWarModal } from './components/FactionWarModal';
import {
  AbyssalAscentTier,
  REP_MILESTONES,
  getAbyssalAscentSurgeDef,
  isAbyssalMawErratic,
  isGemsSystemUnlocked,
} from './data/actProgressionData';
import { ReputationView } from './components/ActProgressionPanels';
import { AuctionView } from './components/AuctionView';
import { CoopRaidView } from './components/CoopRaidView';
import type { CoopLaunchIntent, CoopRewardsPayload } from './data/coopData';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  CATHEDRAL_GOALS,
  CATHEDRAL_KEY_MAX,
  CATHEDRAL_TOTAL_FLOORS,
  createCathedralStageDef,
  regenCathedralKeys,
} from './data/cathedralData';
import {
  MINES_GOALS,
  MINES_TOTAL_SUBFLOORS,
  createMinesStageDef,
} from './data/minesData';
import {
  AETHERIS_CAMPAIGN,
  CONTINENTS,
  HIDDEN_CHAOS_CONTINENT,
  PelagosContractDef,
  TERRAVO_CAMPAIGN,
  getPoiAccessGate,
  getScaledContractEnemyLevel,
} from './data/worldMapData';
import {
  DISPATCH_MISSIONS,
  MEGACAMP_INFO,
  MEGACAMP_SUPPRESS_DURATION_MS,
  PATROL_REGIONS,
  RAID_FACTIONS,
  RAID_ROLL_INTERVAL_MS,
  TROOP_TIER_META,
  TROOP_UNITS,
  TROOP_UNIT_IDS,
  CORPS_MAX_TROOPS,
  buildVanguardSiegeBuff,
  MAX_REGIMENT_LEVEL,
  REGIMENT_ROLE_META,
  ARMY_CORPS_ROLE_META,
  createEmptyTroops,
  deriveCorpsFromState,
  deriveRegimentsFromLegacyState,
  getAllConqueredHubs,
  getCampDisplayName,
  getCampSweepRequirement,
  getCombinedReservePower,
  getCorpsGarrisonedAt,
  getCorpsPower,
  getCorpsPromoteCost,
  getCorpsTroopCount,
  getPromoteTroopCost,
  getRecaptureRequiredTroops,
  getRegimentExpeditionRewards,
  getRegimentPromoteCost,
  getRegimentUpgradeCost,
  getSourceCampForTown,
  getTotalTroopCount,
  getTownDefenseTotal,
  getTownGarrisonCap,
  getTrainBatchCost,
  isAct1FullyLiberated,
  isCampCleared,
  isPatrolRegionUnlocked,
  isTroopTierUnlocked,
  normalizeTroops,
  resolveActiveTrainingQueue,
  rollDispatchRewards,
  rollNextTownThreat,
  syncLegacyTroopBucketsFromCorps,
  syncLegacyTroopBucketsFromRegiments,
} from './data/troopData';
import {
  SoundtrackMode,
  SoundtrackRegion,
  continentToSoundtrackRegion,
  sound,
} from './utils/sound';
import { formatCompact } from './utils/format';
import {
  FAMILIAR_EGG_RATES,
  FORTUNE_CHEST_RATES,
  PRAYER_CONFIG,
  getSpecialPrayerPool,
  getStandardPrayerPool,
} from './utils/gachaOdds';
import {
  ACT3_DROP_GEM_IDS,
  FAMILIAR_TRAITS,
  FAMILIAR_TRAIT_MAP,
  FAMILIAR_TRAIT_PITY_LEGENDARY,
  FAMILIAR_TRAIT_PITY_MYTHIC,
  FORTUNE_CHEST_TIERS,
  FortuneChestTierId,
  HERO_TRAITS,
  HERO_TRAIT_MAP,
  HERO_TRAIT_PITY_LEGENDARY,
  HERO_TRAIT_PITY_MYTHIC,
  LIMITED_BANNER_PITY_CAP,
  RollableTraitDef,
  TRAIT_TIER_RANK,
  getActiveLimitedBanner,
  getFamiliarTraitRollCost,
  getHeroTraitRollCost,
  rollTraitFromPool,
  sumTraitIndexBonus,
} from './data/gachaOverhaulData';
import { resolveGameCodePreset } from './utils/postAct2Preset';
import { useDeviceProfile } from './hooks/useDeviceProfile';
import {
  RESOURCE_EXPLANATIONS,
  ResourceJumpTarget,
  getResourceAmount,
  subscribeResourcePopup,
} from './utils/resourcePopup';
import {
  RESOURCE_META,
  ResourceKind,
  ResourceLogo,
  ResourceSprite,
} from './components/ResourceArt';
import { CharacterStage } from './components/CharacterStage';
import { BottomDock } from './components/BottomDock';
import { SwordStaffCrestIcon } from './components/PowerBadge';
import { BattleArena } from './components/BattleArena';
import { DungeonCollectPayload, DungeonRunView } from './components/DungeonRunView';
import {
  DUNGEON_CONFIGS,
  SetShardGrant,
  evaluateDungeonRank,
  mergeSetShardGrants,
  rollDungeonCompletionRewards,
  rollHighRiskRoomGearOutcome,
} from './data/dungeonData';
import {
  FamiliarEggResult,
  FortuneChestResult,
  PrayerRewardItem,
  SanctuaryTab,
  SanctuaryView,
} from './components/SanctuaryView';
import { RelicPullResultItem, RelicPullSummary } from './components/RelicVaultPanel';
import { SettlementView } from './components/SettlementView';
import { QuestsView } from './components/QuestsView';
import { TrialsView, DirectorySection } from './components/TrialsView';
import type { GatherSwingOutcome } from './components/MaterialGatherModal';
import {
  ActiveGatherNode,
  getGatherNodeVariant,
  rollNextGatherNode,
} from './data/gatherNodeData';
import { ArrowRight, Lock, MapPin, Swords, X } from 'lucide-react';
import { FactionThreatLogo } from './components/TroopArt';
import { CodexView } from './components/CodexView';
import { MercenariesView } from './components/MercenariesView';
import { OrderView } from './components/OrderView';
import { CodexEnemyRoute, resolveEnemyCodexIds, resolveGearCodexTokens } from './data/codexData';
import {
  MercenaryDef,
  getBountyPayoffCost,
  getMercAmbushGraceMs,
  getMercTruceDurationMs,
  getMercenaryBribeCost,
  getMercenaryById,
  getMercenaryClassCrestDrop,
  getMercenaryContinentId,
  getMercenaryScaledRewards,
  getMercenarySealPerks,
  stepActiveMercenaries,
  syncActiveMercenaries,
} from './data/mercenaryData';
import { OrderNodeDef } from './data/orderData';
import { WorldMap3D } from './components/WorldMap3D';
import { ResourceHeaderBar } from './components/ResourceHeaderBar';
import { InventoryModal, InventoryTab } from './components/InventoryModal';
import { HeroSettingsModal } from './components/HeroSettingsModal';
import { FieldGuideModal } from './components/FieldGuideModal';
import { CathedralDirectoryModal } from './components/CathedralDirectoryModal';
import { MinesDirectoryModal } from './components/MinesDirectoryModal';
import { SkyPagodaDirectoryModal } from './components/SkyPagodaDirectoryModal';
import {
  SKY_PAGODA_GOALS,
  SKY_PAGODA_TOTAL_TIERS,
  buildSkyPagodaStageDef,
} from './data/skyPagodaData';
import { Act2SneakPeekModal } from './components/Act2SneakPeekModal';
import { Act1UnlockGuideModal } from './components/Act1UnlockGuideModal';
import { GameActContext } from './contexts/GameActContext';
import { ChronicleModal, StoryBeatModal } from './components/StoryOverlay';
import { STORY_BEATS, StoryBeatDef } from './data/storyData';
import {
  ClassModal,
  EquipmentModal,
  FamiliarModal,
  OutfitModal,
  PowerBreakdownModal,
  ProfileModal,
  RankModal,
  RelicsModal,
  SkillModal,
  StarterClassModal,
  StatsModal,
} from './components/Modals';

import {
  LEGACY_SAVE_KEY,
  SAVE_KEY,
  loadSavedState,
  migrateGear,
  migrateRarity,
  parseSavedState,
} from './utils/saveMigration';

function processIncomingGear(
  prev: GameState,
  incoming: GearItem[]
): {
  inventory: GearItem[];
  oreGain: number;
  refinedOreGain: number;
  shardGain: number;
  codexTokens: string[];
  autoSalvagedCount: number;
} {
  if (incoming.length === 0) {
    return {
      inventory: prev.inventory,
      oreGain: 0,
      refinedOreGain: 0,
      shardGain: 0,
      codexTokens: [],
      autoSalvagedCount: 0,
    };
  }
  const rule = prev.autoSalvageRule ?? 'off';
  const salvageOffClass = Boolean(prev.autoSalvageOffClass);
  const autoLock = prev.autoLockRarity ?? 'off';
  const keptIncoming: GearItem[] = [];
  let oreGain = 0;
  let refinedOreGain = 0;
  let shardGain = 0;
  let autoSalvagedCount = 0;
  const codexTokens: string[] = [];

  for (const rawItem of incoming) {
    codexTokens.push(...resolveGearCodexTokens(rawItem));
    const rarIdx = RARITY_ORDER.indexOf(rawItem.rarity);
    const shouldAutoLock =
      (autoLock === 'legendary' && rarIdx >= RARITY_ORDER.indexOf('legendary')) ||
      (autoLock === 'mythic' && rarIdx >= RARITY_ORDER.indexOf('mythic'));
    const item: GearItem = shouldAutoLock ? { ...rawItem, locked: true } : rawItem;

    const eq = prev.equipped[item.slot];
    const slotLv = prev.slotLevels?.[item.slot] ?? 1;
    const isOffClass = !canEquipGear(item, prev.heroClass);
    const matchesRule =
      (salvageOffClass && isOffClass) ||
      (rule === 'below_rare' && rarIdx < RARITY_ORDER.indexOf('rare')) ||
      (rule === 'below_epic' && rarIdx < RARITY_ORDER.indexOf('epic')) ||
      (rule === 'lower_power' &&
        eq !== null &&
        canEquipGear(item, prev.heroClass) &&
        getGearPower(item, prev.heroClass, slotLv) <= getGearPower(eq, prev.heroClass, slotLv));

    if (!item.locked && matchesRule) {
      const rar = RARITY_CONFIG[item.rarity];
      oreGain += rar.salvageOre;
      refinedOreGain += rar.salvageRefinedOre;
      shardGain += rar.salvageShards;
      autoSalvagedCount += 1;
    } else {
      keptIncoming.push(item);
    }
  }

  return {
    inventory: [...keptIncoming, ...prev.inventory].slice(0, 40),
    oreGain,
    refinedOreGain,
    shardGain,
    codexTokens,
    autoSalvagedCount,
  };
}

function addDailyProgress(
  prev: GameState,
  increments: Partial<Record<DailyBountyMetric, number>>
): Pick<GameState, 'dailyBountiesDay' | 'dailyBountyProgress' | 'claimedDailyBounties'> {
  const effKey = getEffectiveDailyKey(prev);
  const sameDay = prev.dailyBountiesDay === effKey;
  const progress = sameDay ? { ...(prev.dailyBountyProgress ?? {}) } : {};
  const claimed = sameDay ? [...(prev.claimedDailyBounties ?? [])] : [];
  (Object.entries(increments) as Array<[DailyBountyMetric, number | undefined]>).forEach(
    ([metric, amt]) => {
      if (amt && amt > 0) {
        progress[metric] = (progress[metric] ?? 0) + amt;
      }
    }
  );
  return {
    dailyBountiesDay: effKey,
    dailyBountyProgress: progress,
    claimedDailyBounties: claimed,
  };
}

function applyAutoGarrisonTopUp(
  prev: GameState
): Pick<GameState, 'armyReserve' | 'townGarrisons'> {
  const reserve = normalizeTroops(prev.armyReserve);
  const garrisons: Record<string, ReturnType<typeof createEmptyTroops>> = {};
  Object.entries(prev.townGarrisons ?? {}).forEach(([id, counts]) => {
    garrisons[id] = normalizeTroops(counts);
  });
  if (!prev.autoGarrisonTopUp) {
    return { armyReserve: reserve, townGarrisons: garrisons };
  }
  const hubs = getAllConqueredHubs(prev)
    .filter((h) => prev.townThreats?.[h.id]?.status !== 'captured')
    .sort((a, b) => {
      const aRaid = prev.townThreats?.[a.id]?.status === 'raid' ? 0 : 1;
      const bRaid = prev.townThreats?.[b.id]?.status === 'raid' ? 0 : 1;
      return aRaid - bRaid;
    });
  const priorityUnits: TroopUnitId[] = ['cavalry', 'assassin', 'mage', 'ranger', 'swordsman'];
  for (const h of hubs) {
    const lv = prev.settlementLevels?.[h.id] ?? 1;
    const cap = getTownGarrisonCap(h.tier, lv);
    const reqMin = Math.min(cap, getRecaptureRequiredTroops(h.tier, lv, h.id));
    const cur = garrisons[h.id] ?? createEmptyTroops();
    let total = TROOP_UNIT_IDS.reduce((s, u) => s + cur[u], 0);
    if (total >= reqMin) {
      garrisons[h.id] = cur;
      continue;
    }
    for (const uid of priorityUnits) {
      if (total >= reqMin) break;
      const move = Math.min(reserve[uid], reqMin - total);
      if (move > 0) {
        cur[uid] += move;
        reserve[uid] -= move;
        total += move;
      }
    }
    garrisons[h.id] = cur;
  }
  return { armyReserve: reserve, townGarrisons: garrisons };
}


interface ActiveEncounter extends StageDef {
  continentId?: string;
  isContinentBoss?: boolean;
  encounterLabel?: string;
  contractId?: string;
  outpostId?: string;
  suppressFaction?: 'bandits' | 'darkness';
  liberateNodeId?: string;
  threatTownId?: string;
  threatFactionId?: RaidFactionId;
  threatRecaptureTroops?: number;
  mercenaryId?: string;
  isMercenaryAmbush?: boolean;
  mercenaryRewardMult?: number;
  orderNodeId?: string;
}

interface ReturnDestination {
  tab: NavTab;
  trialsSection?: DirectorySection;
  materialTab?: 'wood' | 'stone';
  openCathedral?: boolean;
  openMines?: boolean;
  focusedTownId?: string | null;
}

export default function App() {
  const deviceProfile = useDeviceProfile();
  const [state, setState] = useState<GameState>(() => {
    const initial = loadSavedState();
    return {
      ...initial,
      activeMercenaries: isPrologueCleared(initial) ? syncActiveMercenaries(initial) : [],
    };
  });
  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    try {
      const roomParam = new URLSearchParams(window.location.search).get('room');
      if (roomParam && roomParam.trim().length > 0 && hasTerravoraUnlocked(state)) {
        return 'coop';
      }
    } catch {
      // Ignore invalid URL search
    }
    return 'settlement';
  });
  const [claimedCoopClears, setClaimedCoopClears] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('sxs_claimed_coop_clears');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string').slice(-100) : [];
    } catch {
      return [];
    }
  });
  const claimedCoopClearsRef = useRef<Set<string>>(new Set(claimedCoopClears));
  const [coopLaunchIntent, setCoopLaunchIntent] = useState<CoopLaunchIntent | null>(() => {
    try {
      const roomParam = new URLSearchParams(window.location.search).get('room')?.trim().toUpperCase();
      if (roomParam && /^[A-Z0-9]{4,8}$/.test(roomParam) && hasTerravoraUnlocked(state)) {
        return {
          bossId: 'coop_sun_pyramid',
          difficulty: 'normal',
          mode: 'join',
          joinCode: roomParam,
        };
      }
    } catch {
      // Ignore invalid URL search
    }
    return null;
  });
  const [sanctuaryInitialTab, setSanctuaryInitialTab] = useState<SanctuaryTab>('prayer');
  const [trialsSection, setTrialsSection] = useState<DirectorySection>('directory');
  const [trialsMaterialTab, setTrialsMaterialTab] = useState<'wood' | 'stone'>('wood');
  const [focusedWorldTownId, setFocusedWorldTownId] = useState<string | null>(null);
  const [trackedMercenaryId, setTrackedMercenaryId] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<EquipSlot | null>(null);
  const [equipmentInitialSubTab, setEquipmentInitialSubTab] = useState<'gear' | 'gems'>('gear');
  const [drawer, setDrawer] = useState<CharacterDrawer>('none');
  const [mobileCompanionCardOpen, setMobileCompanionCardOpen] = useState(false);
  useEffect(() => {
    setMobileCompanionCardOpen(false);
  }, [drawer]);
  const [showProfile, setShowProfile] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [inventoryInitialTab, setInventoryInitialTab] = useState<InventoryTab>('resources');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [fieldGuideOpen, setFieldGuideOpen] = useState(false);
  const [tutorialResetSignal, setTutorialResetSignal] = useState(0);
  const [cathedralModalOpen, setCathedralModalOpen] = useState(false);
  const [minesModalOpen, setMinesModalOpen] = useState(false);
  const [skyPagodaModalOpen, setSkyPagodaModalOpen] = useState(false);
  const [sneakPeekOpen, setSneakPeekOpen] = useState(false);
  const [act1GuideOpen, setAct1GuideOpen] = useState(false);
  const [storyQueue, setStoryQueue] = useState<StoryBeatDef[]>([]);
  const [chronicleOpen, setChronicleOpen] = useState(false);
  const seenStoryBeatsRef = useRef<Set<string>>(new Set(state.seenStoryBeats ?? []));
  const activeStoryBeat = storyQueue[0] ?? null;
  const [trialStage, setTrialStage] = useState<ActiveEncounter | null>(null);
  const [activeDungeonRun, setActiveDungeonRun] = useState<{
    dungeonId: DungeonId;
    difficulty: DungeonDifficulty;
    runKey: number;
  } | null>(null);
  const [mapPreviewRegion, setMapPreviewRegion] = useState<string | null>(null);
  const [coopMusicState, setCoopMusicState] = useState<{
    active: boolean;
    continentId?: string;
    isBoss?: boolean;
  }>({ active: false });
  const handleCoopBattleStateChange = useCallback(
    (active: boolean, continentId?: string, isBoss?: boolean) => {
      setCoopMusicState((prev) => {
        if (
          prev.active === active &&
          prev.continentId === continentId &&
          prev.isBoss === isBoss
        ) {
          return prev;
        }
        return { active, continentId, isBoss };
      });
    },
    []
  );
  const [dungeonCombatState, setDungeonCombatState] = useState<{
    active: boolean;
    isBoss?: boolean;
  }>({ active: false });
  const handleDungeonCombatStateChange = useCallback(
    (active: boolean, isBoss?: boolean) => {
      setDungeonCombatState((prev) => {
        if (prev.active === active && prev.isBoss === isBoss) {
          return prev;
        }
        return { active, isBoss };
      });
    },
    []
  );
  useEffect(() => {
    if (activeTab !== 'map' && mapPreviewRegion !== null) {
      setMapPreviewRegion(null);
    }
  }, [activeTab, mapPreviewRegion]);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [lootBanner, setLootBanner] = useState<{
    id: number;
    title: string;
    items: Array<{ kind: ResourceKind; label: string }>;
    note?: string;
  } | null>(null);
  const [resourcePopup, setResourcePopup] = useState<{
    id: number;
    kind: ResourceKind;
  } | null>(null);
  const lastMercStepRef = useRef<number>(0);
  const lastAmbushTriggerRef = useRef<number>(0);
  const canAmbushRef = useRef<boolean>(false);
  const notifiedDispatchesRef = useRef<Set<string>>(new Set());
  const activeTabRef = useRef<NavTab>(activeTab);
  activeTabRef.current = activeTab;
  const returnDestRef = useRef<ReturnDestination | null>(null);
  const setReturnDestination = useCallback((dest: ReturnDestination | null) => {
    returnDestRef.current = dest;
  }, []);
  const exitToReturnScreen = useCallback((wasCathedral = false, wasMines = false) => {
    const dest = returnDestRef.current;
    returnDestRef.current = null;
    setTrialStage(null);
    setActiveDungeonRun(null);
    setState((prev) => {
      if (!prev.siegeBuff) return prev;
      const reserve = normalizeTroops(prev.armyReserve);
      for (const uid of TROOP_UNIT_IDS) {
        reserve[uid] += prev.siegeBuff.units[uid] ?? 0;
      }
      return { ...prev, armyReserve: reserve, siegeBuff: null };
    });
    if (dest) {
      if (dest.trialsSection) setTrialsSection(dest.trialsSection);
      if (dest.materialTab) setTrialsMaterialTab(dest.materialTab);
      if (dest.focusedTownId !== undefined) setFocusedWorldTownId(dest.focusedTownId);
      setActiveTab(dest.tab === 'portal' ? 'arena' : dest.tab);
      if (dest.openCathedral || wasCathedral) setCathedralModalOpen(true);
      if (dest.openMines || wasMines) setMinesModalOpen(true);
    } else {
      if (wasCathedral) setCathedralModalOpen(true);
      if (wasMines) setMinesModalOpen(true);
      setActiveTab('arena');
    }
  }, []);
  const huntMercenaryRef = useRef<((merc: MercenaryDef, opts?: { isAmbush?: boolean }) => void) | null>(null);

  canAmbushRef.current =
    activeTab !== 'portal' &&
    !activeDungeonRun &&
    !cathedralModalOpen &&
    !minesModalOpen &&
    !sneakPeekOpen &&
    !chronicleOpen &&
    storyQueue.length === 0 &&
    drawer === 'none' &&
    !showProfile &&
    !selectedSlot;

  useEffect(() => {
    seenStoryBeatsRef.current = new Set(state.seenStoryBeats ?? []);
  }, [state.seenStoryBeats]);

  const triggerStoryBeat = useCallback((beatId: string) => {
    if (seenStoryBeatsRef.current.has(beatId)) return;
    const beat = STORY_BEATS.find((b) => b.id === beatId);
    if (!beat) return;
    seenStoryBeatsRef.current.add(beatId);
    setState((prev) => {
      if ((prev.seenStoryBeats ?? []).includes(beatId)) return prev;
      return {
        ...prev,
        seenStoryBeats: [...(prev.seenStoryBeats ?? []), beatId],
      };
    });
    setStoryQueue((prev) => (prev.some((b) => b.id === beatId) ? prev : [...prev, beat]));
  }, []);

  useEffect(() => {
    if ((state.highestStage ?? 1) <= 2) {
      if (!(state.seenStoryBeats ?? []).includes('prologue_0_genesis')) {
        triggerStoryBeat('prologue_0_genesis');
      } else if (
        state.starterClassChosen !== false &&
        !(state.seenStoryBeats ?? []).includes('prologue_1_intro')
      ) {
        triggerStoryBeat('prologue_1_intro');
      }
    }
  }, [state.starterClassChosen, state.highestStage, state.seenStoryBeats, triggerStoryBeat]);

  useEffect(() => {
    if (activeTab !== 'portal' || trialStage || activeDungeonRun) return;
    if (state.currentStage === 4) triggerStoryBeat('prologue_2_market');
    else if (state.currentStage === 7) triggerStoryBeat('prologue_3_courtyard');
    else if (state.currentStage === 10) triggerStoryBeat('prologue_4_outskirts');
    else if (state.currentStage === 13) triggerStoryBeat('prologue_5_port_pre');
    else if (state.currentStage === 18) triggerStoryBeat('act1_i1_intro');
    else if (state.currentStage === 21) triggerStoryBeat('act1_smugglers_cove');
    else if (state.currentStage === 24) triggerStoryBeat('act1_coral_shrine');
    else if (state.currentStage === 36) triggerStoryBeat('act1_cathedral');
    else if (state.currentStage === 44) triggerStoryBeat('act1_redhand_fortress');
    else if (state.currentStage === 56) triggerStoryBeat('act1_i13_pyra_pre');
    else if (hasTerravoraUnlocked(state)) {
      if (state.currentStage === 57) triggerStoryBeat('act2_ii1_landing');
      else if (state.currentStage === 63) triggerStoryBeat('act2_ii3_straitbreaker_pre');
      else if (state.currentStage === 80) triggerStoryBeat('act2_ii8_bastion_gate');
      else if (state.currentStage === 101) triggerStoryBeat('act2_ii15_marshal_pre');
      else if (state.currentStage === 121) triggerStoryBeat('act2_ii21_cragspire_pre');
      else if (state.currentStage === 132) triggerStoryBeat('act2_ii24_sunforge_pre');
      else if (state.currentStage === 137) triggerStoryBeat('act2_ii25_bramok_pre');
    }
  }, [activeTab, trialStage, activeDungeonRun, state, triggerStoryBeat]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setState((prev) => {
        if ((prev.energy ?? 0) >= 300) return prev;
        return { ...prev, energy: Math.min(300, (prev.energy ?? 0) + 1) };
      });
    }, 300_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    sound.enabled = state.soundEnabled;
    sound.setMusicEnabled(state.musicEnabled !== false);
  }, [state.soundEnabled, state.musicEnabled]);

  const latestSaveStateRef = useRef(state);
  latestSaveStateRef.current = state;

  useEffect(() => {
    const flushSave = () => {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(latestSaveStateRef.current));
      } catch {
        // Ignore storage quota errors
      }
    };
    const timer = window.setTimeout(flushSave, 750);
    return () => window.clearTimeout(timer);
  }, [state]);

  // Auto-unlock the hero's Act III starter Light Ultimate (starting at Epic 0★) once Aetheris opens
  useEffect(() => {
    if (!hasAetherisUnlocked(state)) return;
    const starter = getAct3StarterUltimate(
      state.heroClass,
      state.ascendedClass,
      state.act3AscendedClass
    );
    if (!starter) return;
    const alreadyOwned = state.unlockedSkills.includes(starter.id);
    const curRar = state.skillRarities?.[starter.id];
    const needsEpicFloor =
      !curRar || RARITY_ORDER.indexOf(curRar) < RARITY_ORDER.indexOf('epic');
    if (alreadyOwned && !needsEpicFloor) return;
    setState((prev) => {
      if (!hasAetherisUnlocked(prev)) return prev;
      const nextUnlocked = prev.unlockedSkills.includes(starter.id)
        ? prev.unlockedSkills
        : [...prev.unlockedSkills, starter.id];
      const nextLevels = prev.skillLevels[starter.id]
        ? prev.skillLevels
        : { ...prev.skillLevels, [starter.id]: 1 };
      const existingRar = prev.skillRarities?.[starter.id];
      const nextRarities =
        !existingRar || RARITY_ORDER.indexOf(existingRar) < RARITY_ORDER.indexOf('epic')
          ? { ...prev.skillRarities, [starter.id]: 'epic' as Rarity }
          : prev.skillRarities;
      const nextStars =
        prev.skillStars?.[starter.id] !== undefined
          ? prev.skillStars
          : { ...prev.skillStars, [starter.id]: 0 };
      return {
        ...prev,
        unlockedSkills: nextUnlocked,
        skillLevels: nextLevels,
        skillRarities: nextRarities,
        skillStars: nextStars,
      };
    });
  }, [
    state.reclaimedContinents,
    state.terravoraUnlocked,
    state.liberatedNodes,
    state.currentContinentId,
    state.heroClass,
    state.ascendedClass,
    state.act3AscendedClass,
    state.unlockedSkills,
    state.skillRarities,
  ]);

  useEffect(() => {
    const flushNow = () => {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(latestSaveStateRef.current));
      } catch {
        // Ignore storage quota errors
      }
    };
    const onVis = () => {
      if (document.hidden) flushNow();
    };
    window.addEventListener('beforeunload', flushNow);
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('beforeunload', flushNow);
      window.removeEventListener('pagehide', flushNow);
      document.removeEventListener('visibilitychange', onVis);
      flushNow();
    };
  }, []);

  const discoveredTrackIds = useMemo<string[]>(() => {
    const ids = new Set<string>([
      'dawn_over_oakhaven',
      'oakhaven_skirmish',
      'embers_of_the_forge',
    ]);
    const prologueDone = isPrologueCleared(state) || (state.highestStage ?? 1) >= 18;
    const terraUnlocked = hasTerravoraUnlocked(state);
    const reclaimed = state.reclaimedContinents ?? [];

    if (prologueDone) {
      ids.add('tides_of_pelagos');
      ids.add('tempest_breakers');
      if ((state.relicPulls ?? 0) > 0 || (state.relicDust ?? 0) > 0 || (state.highestStage ?? 1) >= 22) {
        ids.add('sanctum_of_relics');
      }
      if ((state.highestStage ?? 1) >= 25 || reclaimed.length > 0) {
        ids.add('crown_of_ruin');
      }
    }

    if (terraUnlocked) {
      ids.add('hearth_of_ironroot');
      ids.add('ironroot_crusade');
      ids.add('titan_of_ironroot');
    }

    if (
      terraUnlocked &&
      (isAbyssalMawErratic(state) ||
        (state.materials.abyssalPrism ?? 0) > 0 ||
        (trialStage && (trialStage.id === 99 || trialStage.element === 'Chaos')))
    ) {
      ids.add('abyssal_descent');
    }

    if (state.currentContinentId === 'air' || reclaimed.includes('air')) {
      ids.add('spires_of_aetheris');
      ids.add('gale_valkyries');
    }
    if (state.currentContinentId === 'free_city' || reclaimed.includes('free_city')) {
      ids.add('lanterns_of_vaelor');
      ids.add('vaelor_duelists');
    }
    if (state.currentContinentId === 'fire' || reclaimed.includes('fire')) {
      ids.add('cinder_throne');
      ids.add('ember_legion');
      ids.add('titan_of_ironroot');
    }
    if (state.currentContinentId === 'light_center' || reclaimed.includes('light_center')) {
      ids.add('hymn_of_solis');
      ids.add('radiant_vanguard');
    }
    if (reclaimed.includes('earth')) {
      ids.add('oath_of_the_realm');
    }

    return Array.from(ids);
  }, [
    state.highestStage,
    state.liberatedNodes,
    state.reclaimedContinents,
    state.currentContinentId,
    state.relicPulls,
    state.relicDust,
    state.materials.abyssalPrism,
    trialStage,
  ]);

  useEffect(() => {
    sound.syncDiscoveredTracks(discoveredTrackIds);
  }, [discoveredTrackIds]);

  useEffect(() => {
    const curStage = STAGES.find((s) => s.id === state.currentStage);
    const inProloguePhase =
      !isPrologueCleared(state) && (state.highestStage ?? 1) < 18;

    let region: SoundtrackRegion = inProloguePhase
      ? 'prologue'
      : continentToSoundtrackRegion(state.currentContinentId);
    let mode: SoundtrackMode = 'ambient';

    if (activeStoryBeat !== null) {
      // Story cutscenes play the realm's fantasy BG music; battle music starts when the fight begins
      mode = 'ambient';
    } else if (activeTab === 'coop' && coopMusicState.active) {
      region = continentToSoundtrackRegion(
        coopMusicState.continentId ?? state.currentContinentId
      );
      mode = coopMusicState.isBoss ? 'boss' : 'battle';
    } else if (activeTab === 'portal') {
      if (activeDungeonRun) {
        const dCfg = DUNGEON_CONFIGS[activeDungeonRun.dungeonId];
        region = dCfg?.act === 'act1' ? 'water' : 'earth';
        mode = dungeonCombatState.active
          ? dungeonCombatState.isBoss
            ? 'boss'
            : 'battle'
          : 'ambient';
      } else if (trialStage) {
        if (trialStage.id === 99 || trialStage.element === 'Chaos') {
          region = 'chaos';
        } else if (trialStage.continentId) {
          region = continentToSoundtrackRegion(trialStage.continentId);
        } else if (
          (trialStage.actLabel ?? '').includes('III') ||
          Boolean(trialStage.skyPagodaTier)
        ) {
          region = 'air';
        } else if (
          (trialStage.actLabel ?? '').includes('II') ||
          Boolean(trialStage.minesSubFloor)
        ) {
          region = 'earth';
        } else if ((trialStage.actLabel ?? '').includes('Prologue')) {
          region = 'prologue';
        } else {
          region = continentToSoundtrackRegion(state.currentContinentId);
        }
        const isTrialBoss = Boolean(
          trialStage.bossTier === 'boss' ||
            trialStage.bossTier === 'continent_boss' ||
            trialStage.bossTier === 'overlord' ||
            trialStage.isGeneralBoss ||
            trialStage.isContinentBoss
        );
        mode = isTrialBoss ? 'boss' : 'battle';
      } else {
        if (inProloguePhase && (curStage?.id ?? state.currentStage) <= 17) {
          region = 'prologue';
        } else if (curStage?.continentId) {
          region = continentToSoundtrackRegion(curStage.continentId);
        } else if ((curStage?.id ?? state.currentStage) >= 57) {
          region = 'earth';
        } else {
          region = 'water';
        }
        const isStageBoss = Boolean(
          curStage?.bossTier === 'boss' || curStage?.isGeneralBoss
        );
        mode = isStageBoss ? 'boss' : 'battle';
      }
    } else if (activeTab === 'map' && mapPreviewRegion) {
      region = continentToSoundtrackRegion(mapPreviewRegion);
      mode = 'ambient';
    }

    sound.setSoundtrack(region, mode);
  }, [
    state.currentContinentId,
    state.highestStage,
    state.currentStage,
    state.liberatedNodes,
    state.reclaimedContinents,
    activeTab,
    trialStage,
    activeDungeonRun,
    activeStoryBeat,
    mapPreviewRegion,
    coopMusicState,
    dungeonCombatState,
  ]);

  useEffect(() => {
    const onUnlock = () => {
      if (sound.musicEnabled) {
        sound.unlockAudio();
      }
    };
    window.addEventListener('pointerdown', onUnlock, { passive: true });
    window.addEventListener('click', onUnlock, { passive: true });
    window.addEventListener('touchstart', onUnlock, { passive: true });
    window.addEventListener('touchend', onUnlock, { passive: true });
    window.addEventListener('keydown', onUnlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onUnlock);
      window.removeEventListener('click', onUnlock);
      window.removeEventListener('touchstart', onUnlock);
      window.removeEventListener('touchend', onUnlock);
      window.removeEventListener('keydown', onUnlock);
      sound.stopMusic();
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setLootBanner(null);
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2500);
  }, []);

  const showLootBanner = useCallback(
    (
      title: string,
      items: Array<{ kind: ResourceKind; label: string }>,
      note?: string
    ) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToast(null);
      setLootBanner({ id, title, items, note });
      window.setTimeout(() => {
        setLootBanner((cur) => (cur?.id === id ? null : cur));
      }, 2800);
    },
    []
  );

  useEffect(() => {
    return subscribeResourcePopup((kind) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setResourcePopup({ id, kind });
      window.setTimeout(() => {
        setResourcePopup((cur) => (cur?.id === id ? null : cur));
      }, 2500);
    });
  }, []);

  const handleJumpFromResourcePopup = (target: ResourceJumpTarget) => {
    sound.playClick();
    setResourcePopup(null);
    setMapExpanded(false);
    setTrialStage(null);
    setActiveDungeonRun(null);
    setCathedralModalOpen(false);
    setMinesModalOpen(false);
    setDrawer('none');
    if (
      !isPrologueCleared(state) &&
      target !== 'sanctuary' &&
      target !== 'smithy'
    ) {
      showToast('Break the Siege of Valenport to access!');
      return;
    }
    switch (target) {
      case 'material_wood':
        setTrialsSection('materials');
        setTrialsMaterialTab('wood');
        setActiveTab('arena');
        break;
      case 'material_stone':
        setTrialsSection('materials');
        setTrialsMaterialTab('stone');
        setActiveTab('arena');
        break;
      case 'trials':
        setTrialsSection('bosses');
        setActiveTab('arena');
        break;
      case 'cathedral':
        setActiveTab('arena');
        setCathedralModalOpen(true);
        break;
      case 'sanctuary':
        setSanctuaryInitialTab('prayer');
        setActiveTab('sanctuary');
        break;
      case 'sanctuary_relics':
        setSanctuaryInitialTab('relics');
        setActiveTab('sanctuary');
        break;
      case 'familiar':
        if (state.familiarUnlocked) {
          setDrawer('familiar');
        } else {
          setActiveTab('sanctuary');
        }
        break;
      case 'map':
        setActiveTab('map');
        break;
      case 'smithy':
        setActiveTab('settlement');
        break;
    }
  };

  // Background loop: resolve Barracks training queue + town raid timers & new threat rolls
  useEffect(() => {
    const allSettlements = CONTINENTS.flatMap((c) => c.settlements ?? []);
    const interval = window.setInterval(() => {
      const now = Date.now();
      let pendingMsg: string | null = null;
      let pendingAmbushMercId: string | null = null;
      let pendingWarDeclaredMsg: string | null = null;

      setState((prev) => {
        let changed = false;
        let nextGold = prev.gold;
        let nextWood = prev.materials.wood ?? 0;
        let nextStone = prev.materials.stone ?? 0;
        let nextOre = prev.materials.ore ?? 0;
        let nextCrests = prev.classCrests ?? createEmptyTroops();
        let nextDiscoveredMercs = prev.discoveredMercenaries ?? [];
        let nextGarrisons = prev.townGarrisons ?? {};
        let nextThreats = prev.townThreats ?? {};

        const queueRes = resolveActiveTrainingQueue(
          prev.trainingQueue ?? [],
          normalizeTroops(prev.armyReserve),
          now
        );
        let nextQueue = prev.trainingQueue ?? [];
        let nextReserve = prev.armyReserve;
        if (queueRes.completedCount > 0) {
          changed = true;
          nextQueue = queueRes.nextQueue;
          nextReserve = queueRes.nextReserve;
          if (prev.autoGarrisonTopUp) {
            const topped = applyAutoGarrisonTopUp({
              ...prev,
              armyReserve: nextReserve,
              townGarrisons: nextGarrisons,
              townThreats: nextThreats,
            });
            nextReserve = topped.armyReserve ?? nextReserve;
            nextGarrisons = topped.townGarrisons ?? nextGarrisons;
          }
          pendingMsg = `+${queueRes.completedCount} T1 Troops ready in Reserve!`;
        }

        // Notify once when any Barracks Dispatch mission completes
        for (const disp of prev.troopDispatches ?? []) {
          if (now >= disp.completesAt && !notifiedDispatchesRef.current.has(disp.id)) {
            notifiedDispatchesRef.current.add(disp.id);
            if (!pendingMsg) {
              pendingMsg = `Expedition "${disp.title}" returned! Claim rewards in Barracks.`;
            }
          }
        }

        // Map Patrol & Scavenge Spoils Tick (every 20s)
        let nextPatrols = prev.mapPatrols ?? {};
        let nextPatrolTickAt = prev.patrolLastTickAt ?? now;
        let pendingRegimentsUpdate = prev.regiments;
        let pendingCorpsUpdate = prev.armyCorps;
        if (now - nextPatrolTickAt >= 20_000) {
          nextPatrolTickAt = now;
          const curCorpsList = deriveCorpsFromState(prev);
          let corpsChanged = false;
          let corpsPatrolTroops = 0;
          const updatedCorpsList = curCorpsList.map((c) => {
            const trCount = getCorpsTroopCount(c);
            if (trCount <= 0) return c;
            const tierMult = c.tier === 2 ? 1.7 : 1.0;
            const sqMult = 0.5 + trCount * 0.12;
            const isTerra = c.continentId === 'earth';
            const isAether = c.continentId === 'air';
            const highTierContinent = isTerra || isAether;
            if (c.role === 'patrol') {
              corpsPatrolTroops += trCount;
              corpsChanged = true;
              const goldGain = Math.max(3, Math.round((isAether ? 7 : 5) * tierMult * sqMult));
              const oreGain = Math.random() < Math.min(0.95, (isAether ? 0.3 : 0.22) * tierMult * sqMult * 0.6) ? 1 : 0;
              const shardGain = Math.random() < Math.min(0.85, (isAether ? 0.28 : 0.16) * tierMult) ? 1 : 0;
              const crestGain = Math.random() < (c.tier === 2 ? 0.14 : 0.08) ? 1 : 0;
              return {
                ...c,
                pendingGold: Math.min(9999, (c.pendingGold ?? 0) + goldGain),
                pendingOre: Math.min(400, (c.pendingOre ?? 0) + oreGain),
                pendingShards: Math.min(200, (c.pendingShards ?? 0) + shardGain),
                pendingCrests: Math.min(50, (c.pendingCrests ?? 0) + crestGain),
              };
            }
            if (c.role === 'scavenge') {
              corpsChanged = true;
              const mults = getCorpsScavengeMultipliers(c);
              const baseScale = tierMult * Math.max(0.7, sqMult * 0.6);
              const woodGain = Math.max(
                1,
                Math.round((isAether ? 2.2 : isTerra ? 1.8 : 1.2) * baseScale * mults.wood)
              );
              const stoneGain = Math.max(
                1,
                Math.round((isAether ? 2.2 : isTerra ? 1.8 : 1.0) * baseScale * mults.stone)
              );
              const oreChance = Math.min(
                0.98,
                (isAether ? 0.78 : isTerra ? 0.65 : 0.42) * tierMult * mults.ore
              );
              const oreGain =
                Math.random() < oreChance
                  ? mults.ore >= 2.0 && Math.random() < 0.45
                    ? 2
                    : 1
                  : 0;
              const refinedChance = Math.min(
                0.88,
                (highTierContinent
                  ? isAether
                    ? c.tier === 2
                      ? 0.34
                      : 0.2
                    : c.tier === 2
                    ? 0.24
                    : 0.12
                  : 0) * mults.refinedOre
              );
              const refinedGain = highTierContinent && Math.random() < refinedChance ? 1 : 0;
              const shardChance = Math.min(
                0.9,
                (isAether ? 0.26 : 0.14) * tierMult * mults.starShards
              );
              const shardGain = Math.random() < shardChance ? 1 : 0;
              const goldGain =
                mults.gold >= 1.2
                  ? Math.max(
                      1,
                      Math.round((isAether ? 5 : isTerra ? 4 : 3) * tierMult * sqMult * (mults.gold - 0.6))
                    )
                  : 0;
              return {
                ...c,
                pendingGold: Math.min(9999, (c.pendingGold ?? 0) + goldGain),
                pendingWood: Math.min(600, (c.pendingWood ?? 0) + woodGain),
                pendingStone: Math.min(600, (c.pendingStone ?? 0) + stoneGain),
                pendingOre: Math.min(400, (c.pendingOre ?? 0) + oreGain),
                pendingRefinedOre: Math.min(120, (c.pendingRefinedOre ?? 0) + refinedGain),
                pendingShards: Math.min(200, (c.pendingShards ?? 0) + shardGain),
              };
            }
            return c;
          });
          if (corpsChanged) {
            changed = true;
            pendingCorpsUpdate = updatedCorpsList;
          }

          // Active patrolling Army Corps occasionally uncover hidden '?' Mercenaries
          if (corpsPatrolTroops >= 3 && Math.random() < Math.min(0.65, 0.18 + corpsPatrolTroops * 0.03)) {
            const hiddenTracked = (prev.activeMercenaries ?? []).find(
              (m) => !nextDiscoveredMercs.includes(m.id)
            );
            if (hiddenTracked) {
              changed = true;
              nextDiscoveredMercs = [...nextDiscoveredMercs, hiddenTracked.id];
              const mDef = getMercenaryById(hiddenTracked.id);
              if (!pendingMsg && mDef) {
                pendingMsg = `Patrol Corps uncovered mercenary ${mDef.name} on the map!`;
              }
            }
          }
        }

        const prologueReady = isPrologueCleared(prev);
        let nextRollAt = prev.lastRaidRollAt ?? now;
        if (prologueReady) {
          const activeCorpsForRaids = pendingCorpsUpdate ?? deriveCorpsFromState(prev);
          const threatEntries = Object.values(nextThreats);
          for (const threat of threatEntries) {
            if (threat.status === 'raid' && now >= threat.expiresAt) {
              changed = true;
              nextRollAt = now;
              if (nextThreats === prev.townThreats) nextThreats = { ...nextThreats };
              const hub = allSettlements.find((s) => s.id === threat.townId);
              const garrisonCorps = getCorpsGarrisonedAt(activeCorpsForRaids, threat.townId);
              const corpsCount = garrisonCorps ? getCorpsTroopCount(garrisonCorps) : 0;
              const corpsPower = garrisonCorps ? getCorpsPower(garrisonCorps) : 0;
              const defensePower = getTownDefenseTotal(
                hub?.tier ?? 'settlement',
                1,
                garrisonCorps?.troops ?? null
              );
              const defended = Boolean(
                garrisonCorps && corpsCount > 0 && (defensePower >= threat.power || corpsPower >= (threat.requiredTroops ?? 1) * 10)
              );
              if (defended && garrisonCorps) {
                delete nextThreats[threat.townId];
                const isTerra = (hub?.recommendedCp ?? 0) >= 35000;
                nextGold += isTerra ? 45 : 18;
                nextWood += isTerra ? 4 : 2;
                nextStone += isTerra ? 4 : 2;
                nextOre += isTerra ? 3 : 1;
                let crestNote = '';
                if (isTerra || Math.random() < 0.5) {
                  const randUid = TROOP_UNIT_IDS[Math.floor(Math.random() * TROOP_UNIT_IDS.length)];
                  if (nextCrests === prev.classCrests) nextCrests = { ...nextCrests };
                  nextCrests[randUid] = (nextCrests[randUid] ?? 0) + 1;
                  crestNote = ` (+1 ${TROOP_UNITS[randUid].name} Crest)`;
                }
                pendingMsg = `${garrisonCorps.name} repelled raid at ${hub?.name ?? threat.townId}!${crestNote}`;
              } else {
                nextThreats[threat.townId] = { ...threat, status: 'captured' };
                if (nextGarrisons === prev.townGarrisons) nextGarrisons = { ...nextGarrisons };
                nextGarrisons[threat.townId] = createEmptyTroops();
                pendingMsg = garrisonCorps
                  ? `${hub?.name ?? threat.townId} fell despite ${garrisonCorps.name}!`
                  : `${hub?.name ?? threat.townId} was UNDEFENDED and CAPTURED!`;
              }
            }
          }

          if (now - nextRollAt >= RAID_ROLL_INTERVAL_MS) {
            nextRollAt = now;
            changed = true;
            const nextThreat = rollNextTownThreat(
              { ...prev, townThreats: nextThreats },
              now
            );
            if (nextThreat) {
              if (nextThreats === prev.townThreats) nextThreats = { ...nextThreats };
              nextThreats[nextThreat.townId] = nextThreat;
              const hub = allSettlements.find((s) => s.id === nextThreat.townId);
              const faction = RAID_FACTIONS[nextThreat.factionId];
              pendingMsg = `${faction.name} incoming at ${hub?.name ?? nextThreat.townId}!`;
            }
          }
        }

        // Rare enemy-initiated Faction War roll (players cannot declare war)
        const FACTION_WAR_ROLL_INTERVAL_MS = 600_000; // check every 10 minutes
        const FACTION_WAR_ROLL_CHANCE = 0.08; // 8% per check (~once every ~2 hours)
        let nextActiveFactionWar = prev.activeFactionWar ?? null;
        let nextFactionWarRollAt = prev.lastFactionWarRollAt ?? now;
        if (
          prologueReady &&
          !nextActiveFactionWar &&
          (prev.liberatedNodes?.length ?? 0) >= 2 &&
          now - nextFactionWarRollAt >= FACTION_WAR_ROLL_INTERVAL_MS
        ) {
          nextFactionWarRollAt = now;
          changed = true;
          if (Math.random() < FACTION_WAR_ROLL_CHANCE) {
            const enemyWar = createFactionWar(
              prev.liberatedNodes,
              prev.level,
              prev.factionWarsWon ?? 0
            );
            if (enemyWar) {
              nextActiveFactionWar = enemyWar;
              pendingWarDeclaredMsg = `WAR DECLARED! ${enemyWar.factionName} declared war on ${enemyWar.targetName}!`;
            }
          }
        }

        let nextActiveMercs = prologueReady ? prev.activeMercenaries ?? [] : [];
        let nextGraceUntil = prev.mercAmbushGraceUntil ?? 0;
        const heatForStep = Math.max(0, Math.min(5, Math.round(prev.bountyHeat ?? 1)));
        if (
          prologueReady &&
          ((heatForStep > 0 && nextActiveMercs.length === 0) ||
            now - lastMercStepRef.current >= 8000)
        ) {
          lastMercStepRef.current = now;
          const allowAmbushNow =
            canAmbushRef.current && now - lastAmbushTriggerRef.current >= 25000;
          const stepRes = stepActiveMercenaries(
            { ...prev, townThreats: nextThreats },
            now,
            allowAmbushNow
          );
          nextActiveMercs = stepRes.trackers;
          changed = true;
          if (stepRes.ambushMercId && allowAmbushNow) {
            pendingAmbushMercId = stepRes.ambushMercId;
            nextGraceUntil = now + getMercAmbushGraceMs(prev.level);
          } else if (!pendingMsg && stepRes.alertEvent) {
            pendingMsg =
              stepRes.alertEvent.level === 2
                ? `URGENT ALERT: Mercenary ${stepRes.alertEvent.mercName} is closing in for an ambush!`
                : `ALERT: Mercenary ${stepRes.alertEvent.mercName} spotted hunting nearby!`;
          } else if (!pendingMsg && stepRes.huntingWarningName) {
            pendingMsg = `Mercenary ${stepRes.huntingWarningName} is hunting near your hub!`;
          }
        }

        if (!changed) return prev;
        return {
          ...prev,
          gold: nextGold,
          materials: {
            ...prev.materials,
            wood: nextWood,
            stone: nextStone,
            ore: nextOre,
          },
          classCrests: nextCrests,
          discoveredMercenaries: nextDiscoveredMercs,
          mapPatrols: nextPatrols,
          patrolLastTickAt: nextPatrolTickAt,
          regiments: pendingRegimentsUpdate,
          armyCorps: pendingCorpsUpdate,
          armyReserve: nextReserve,
          trainingQueue: nextQueue,
          townGarrisons: nextGarrisons,
          townThreats: nextThreats,
          lastRaidRollAt: nextRollAt,
          activeFactionWar: nextActiveFactionWar,
          lastFactionWarRollAt: nextFactionWarRollAt,
          activeMercenaries: nextActiveMercs,
          mercAmbushGraceUntil: nextGraceUntil,
        };
      });

      if (pendingWarDeclaredMsg) {
        const msg = pendingWarDeclaredMsg;
        window.setTimeout(() => {
          sound.playGuardParry();
          showToast(msg);
          if (canAmbushRef.current) {
            setShowFactionWarModal(true);
          }
        }, 0);
      } else if (pendingAmbushMercId && now - lastAmbushTriggerRef.current >= 25000) {
        const ambushMerc = getMercenaryById(pendingAmbushMercId);
        if (ambushMerc && canAmbushRef.current) {
          lastAmbushTriggerRef.current = now;
          window.setTimeout(() => {
            huntMercenaryRef.current?.(ambushMerc, { isAmbush: true });
            showToast(`AMBUSH! ${ambushMerc.name} cornered you!`);
          }, 0);
        }
      } else if (pendingMsg) {
        const msg = pendingMsg;
        window.setTimeout(() => showToast(msg), 0);
      }
    }, 1500);
    return () => window.clearInterval(interval);
  }, [showToast]);

  const [outpostDrawerOpen, setOutpostDrawerOpen] = useState(false);
  const [showFactionWarModal, setShowFactionWarModal] = useState(false);
  const [offlineReport, setOfflineReport] = useState<ReturnType<typeof calculateOfflineExpeditionReport>>(null);
  const [floorBlessingChoices, setFloorBlessingChoices] = useState<{ label: string; choices: FloorBlessingDef[] } | null>(null);
  const offlineCheckedRef = useRef(false);

  useEffect(() => {
    if (offlineCheckedRef.current) return;
    offlineCheckedRef.current = true;
    const report = calculateOfflineExpeditionReport(
      state.lastSavedAt,
      Math.max(1, (state.liberatedNodes?.length ?? 0) + (state.reclaimedContinents?.length ?? 0))
    );
    if (report) setOfflineReport(report);
  }, [state.lastSavedAt, state.liberatedNodes, state.reclaimedContinents]);

  const stats = useMemo(
    () => computeHeroStats(state),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      state.heroClass,
      state.rankIndex,
      state.level,
      state.ascendedClass,
      state.terravoraUnlocked,
      state.activeFamiliarId,
      state.ownedFamiliars,
      state.familiarStars,
      state.familiarSkillTrees,
      state.equipped,
      state.slotLevels,
      state.activatedShrines,
      state.act1FinaleClaimed,
      state.reclaimedContinents,
      state.clearedOutposts,
      state.liberatedNodes,
      state.earthBlessing,
      state.hearthBlessing,
      state.troopFormation,
      state.codexClaimedMilestones,
      state.townSiegeWins,
      state.equippedSkills,
      state.equippedUltimate,
      state.skillLevels,
      state.skillRarities,
      state.skillStars,
      state.relics,
      state.equippedRelics,
      state.relicSlotLevels,
      state.relicResonanceFloor,
      state.armyReserve,
      state.armyTier2,
      state.armyTier3,
      state.regiments,
      state.townGarrisons,
      state.continentRep,
      state.continentRepClaimed,
      state.highestStage,
      state.currentStage,
      state.minesHighestSubFloor,
    ]
  );

  const handleClaimOfflineReport = () => {
    if (!offlineReport) return;
    sound.playChestFanfare();
    setState((prev) => ({
      ...prev,
      gold: prev.gold + offlineReport.gold,
      exp: prev.exp + offlineReport.exp,
      fortuneKeys: (prev.fortuneKeys ?? 0) + offlineReport.keys,
      relicDust: (prev.relicDust ?? 0) + offlineReport.dust,
      materials: { ...prev.materials, ore: prev.materials.ore + offlineReport.ore },
      lastSavedAt: Date.now(),
    }));
    showToast(`Collected +${offlineReport.gold}G, +${offlineReport.ore} Ore & +${offlineReport.dust} Dust!`);
    setOfflineReport(null);
  };

  const handleClaimRovingEncounter = (enc: RovingEncounterDef) => {
    sound.playChestFanfare();
    setState((prev) => ({
      ...prev,
      gold: prev.gold + enc.rewardGold,
      fortuneKeys: (prev.fortuneKeys ?? 0) + enc.rewardKeys,
      relicDust: (prev.relicDust ?? 0) + enc.rewardDust,
      materials: { ...prev.materials, ore: prev.materials.ore + enc.rewardOre },
    }));
    showToast(`${enc.title} cleared! +${enc.rewardGold}G · +${enc.rewardKeys} Key`);
  };

  const handleStartOutpostDispatch = (tpl: OutpostDispatchTemplate) => {
    sound.playClick();
    const famLabel = state.activeFamiliarId ? FAMILIARS.find((f) => f.id === state.activeFamiliarId)?.name : null;
    const assignedLabel = famLabel ? `${famLabel} & Guard` : 'Reserve Guard';
    const mission = createOutpostDispatch(tpl, assignedLabel);
    setState((prev) => ({
      ...prev,
      outpostDispatches: [...(prev.outpostDispatches ?? []), mission],
    }));
    showToast(`Dispatched ${tpl.title} (${Math.round(tpl.durationSec / 60)}m)!`);
  };

  const handleClaimOutpostDispatch = (dispatchId: string) => {
    const mission = (state.outpostDispatches ?? []).find((d) => d.id === dispatchId);
    if (!mission) return;
    sound.playChestFanfare();
    setState((prev) => ({
      ...prev,
      gold: prev.gold + mission.rewardGold,
      relicDust: (prev.relicDust ?? 0) + mission.rewardDust,
      rerollTokens: (prev.rerollTokens ?? 0) + mission.rewardReroll,
      materials:
        mission.rewardMineral && mission.rewardMineralAmt
          ? {
              ...prev.materials,
              [mission.rewardMineral]:
                (Number(prev.materials[mission.rewardMineral]) || 0) + mission.rewardMineralAmt,
            }
          : prev.materials,
      outpostDispatches: (prev.outpostDispatches ?? []).filter((d) => d.id !== dispatchId),
    }));
    showToast(`${mission.title} complete! +${mission.rewardGold}G · +${mission.rewardDust} Dust`);
  };

  const handleDefendTownSiege = (townId: string) => {
    sound.playGuardParry();
    setState((prev) => ({
      ...prev,
      gold: prev.gold + 320,
      townSiegeWins: {
        ...(prev.townSiegeWins ?? {}),
        [townId]: (prev.townSiegeWins?.[townId] ?? 0) + 1,
      },
    }));
    showToast('Raid repelled! Regional passive bonus permanently boosted +3%!');
  };

  const handleOpenActiveFactionWar = () => {
    if (!state.activeFactionWar) return;
    setShowFactionWarModal(true);
  };

  const handleSelectWarDecision = (opt: WarDecisionOption) => {
    setState((prev) => {
      const war = prev.activeFactionWar;
      if (!war || war.decisions[opt.slot]) return prev;
      const cost = opt.goldCost ?? 0;
      if (prev.gold < cost) {
        showToast(`Need ${cost}G for ${opt.title}.`);
        return prev;
      }
      const wallDelta = opt.effect.wallBonus ?? 0;
      const nextWallMax = opt.slot === 'mid_council' || wallDelta < 0 ? war.wallMax : war.wallMax + wallDelta;
      const nextWall = Math.max(10, Math.min(nextWallMax, war.wallIntegrity + wallDelta));
      const nextPrepEnds = war.prepEndsAt + (opt.effect.extendPrepSec ?? 0) * 1000;
      const nextWaves = opt.effect.enemyReductionPct
        ? war.waves.map((w) => ({
            ...w,
            remainingEnemies: w.cleared
              ? 0
              : Math.max(50, Math.round(w.remainingEnemies * (1 - (opt.effect.enemyReductionPct ?? 0) / 100))),
          }))
        : war.waves;

      const nextPhase = opt.slot === 'mid_council' ? 'active' : war.phase;
      sound.playUpgrade();
      showToast(`Decree enacted: ${opt.title} (${opt.impactTag})`);
      return {
        ...prev,
        gold: prev.gold - cost,
        activeFactionWar: {
          ...war,
          phase: nextPhase,
          prepEndsAt: nextPrepEnds,
          wallMax: nextWallMax,
          wallIntegrity: nextWall,
          waves: nextWaves,
          decisions: { ...war.decisions, [opt.slot]: opt.id },
          battleLog: [`⚡ DECREE: ${opt.title} — ${opt.impactTag} (${opt.subtitle})`, ...war.battleLog.slice(0, 8)],
        },
      };
    });
  };

  const handleLaunchFactionWarBattle = () => {
    const war = state.activeFactionWar;
    if (!war) return;
    const breakdown = computeWarTroopBreakdown(state, war);
    const stage = buildFactionWarBattleStage(
      war,
      state.level,
      stats.combatPower,
      breakdown.effectivePower,
      state.worldLevelOffset ?? 0
    );
    sound.playGuardParry();
    setShowFactionWarModal(false);
    setActiveDungeonRun(null);
    setTrialStage(stage);
    setActiveTab('portal');
    showToast(`⚔️ Entering LIVE Battle: ${war.targetName} Wave ${war.currentWave}/5!`);
  };

  const handleToggleWorldLevel = () => {
    setState((prev) => {
      const nextOffset = prev.worldLevelOffset === -1 ? 0 : -1;
      return {
        ...prev,
        worldLevelOffset: nextOffset,
      };
    });
  };

  const handleLaunchCoopFactionWar = (mode: 'create' | 'browse') => {
    const war = state.activeFactionWar;
    const cont = String(war?.continentId ?? state.currentContinentId);
    const bossId =
      cont === 'aetheris' || cont === 'air'
        ? 'coop_war_aetheris'
        : cont === 'terravora' || cont === 'earth'
        ? 'coop_war_terravora'
        : 'coop_war_pelagos';
    sound.playGuardParry();
    setShowFactionWarModal(false);
    setCoopLaunchIntent({
      bossId,
      difficulty: 'normal',
      mode,
    });
    selectTab('coop');
  };

  const handleStartFactionWar = () => {
    setState((prev) => {
      if (!prev.activeFactionWar) return prev;
      return {
        ...prev,
        activeFactionWar: {
          ...prev.activeFactionWar,
          phase: 'active',
          battleLog: [
            `📣 The horns roar across ${prev.activeFactionWar.targetName}! Hero leads the defense against ${prev.activeFactionWar.factionName}!`,
            ...prev.activeFactionWar.battleLog.slice(0, 8),
          ],
        },
      };
    });
    sound.playGuardParry();
  };

  const handleClaimFactionWarRewards = () => {
    const war = state.activeFactionWar;
    if (!war || war.phase !== 'victory') return;
    sound.playChestFanfare();
    setState((prev) => ({
      ...prev,
      gold: prev.gold + war.rewardGold,
      relicDust: (prev.relicDust ?? 0) + war.rewardDust,
      rerollTokens: (prev.rerollTokens ?? 0) + war.rewardReroll,
      materials: {
        ...prev.materials,
        refinedOre: prev.materials.refinedOre + war.rewardOre,
      },
      continentRep: {
        ...(prev.continentRep ?? {}),
        [war.continentId]: (prev.continentRep?.[war.continentId] ?? 0) + war.rewardRep,
      },
      factionWarsWon: (prev.factionWarsWon ?? 0) + 1,
      activeFactionWar: null,
      lastFactionWarRollAt: Date.now(),
    }));
    setShowFactionWarModal(false);
    showToast(`Victory at ${war.targetName}! +${war.rewardGold.toLocaleString()}G · +${war.rewardRep} Rep`);
  };

  const handleDismissFactionWar = () => {
    setState((prev) => ({
      ...prev,
      activeFactionWar: null,
      lastFactionWarRollAt: Date.now(),
    }));
    setShowFactionWarModal(false);
    showToast('Regrouped forces. Strengthen your army before the next enemy war declaration.');
  };

  const handleClaimCodexMilestone = (kills: number) => {
    sound.playUpgrade();
    setState((prev) => {
      const existing = prev.codexClaimedMilestones?.['all'] ?? [];
      if (existing.includes(kills)) return prev;
      return {
        ...prev,
        codexClaimedMilestones: {
          ...(prev.codexClaimedMilestones ?? {}),
          all: [...existing, kills],
        },
      };
    });
    showToast(`Codex milestone (${kills} kills) claimed!`);
  };

  const handleClaimRepMilestone = (continentId: string, points: number) => {
    const def = REP_MILESTONES.find((m) => m.points === points);
    if (!def) return;
    sound.playChestFanfare();
    setState((prev) => {
      const existing = prev.continentRepClaimed?.[continentId] ?? [];
      if (existing.includes(points)) return prev;
      return {
        ...prev,
        gold: prev.gold + def.gold,
        relicDust: (prev.relicDust ?? 0) + def.dust,
        rerollTokens: (prev.rerollTokens ?? 0) + def.reroll,
        fortuneKeys: (prev.fortuneKeys ?? 0) + def.keys,
        continentRepClaimed: {
          ...(prev.continentRepClaimed ?? {}),
          [continentId]: [...existing, points],
        },
      };
    });
    showToast(`${def.label} Reputation claimed! +${def.gold}G · +${def.dust} Dust`);
  };

  const handleClaimAct1Readiness = () => {
    if (state.act1ReadinessClaimed || !state.terravoraUnlocked) return;
    sound.playChestFanfare();
    setState((prev) => ({
      ...prev,
      act1ReadinessClaimed: true,
      gold: prev.gold + 1500,
      rerollTokens: (prev.rerollTokens ?? 0) + 2,
      materials: {
        ...prev.materials,
        ochreShard: (prev.materials.ochreShard ?? 0) + 6,
      },
    }));
    showToast('Terravora Prep Cache claimed! +1,500G · +6 Ochre Shard · +2 Reroll!');
  };
  const act2UnlockStatus = useMemo(
    () => getAct2UnlockStatus(state, stats.combatPower),
    [state, stats.combatPower]
  );

  useEffect(() => {
    if (!state.terravoraUnlocked && act2UnlockStatus.unlocked) {
      setState((prev) =>
        prev.terravoraUnlocked
          ? prev
          : {
              ...prev,
              terravoraUnlocked: true,
              highestStage: Math.max(prev.highestStage, 57),
            }
      );
      showToast('Eastern Storm-Wall shattered! Terravora awaits, and Class Ascension is open.');
    }
  }, [state.terravoraUnlocked, act2UnlockStatus.unlocked, showToast]);

  useEffect(() => {
    if (
      isPrologueCleared(state) &&
      !hasTerravoraUnlocked(state) &&
      !state.act1GuideSeen &&
      storyQueue.length === 0 &&
      !activeDungeonRun &&
      !trialStage
    ) {
      setAct1GuideOpen(true);
      setState((prev) => (prev.act1GuideSeen ? prev : { ...prev, act1GuideSeen: true }));
    }
  }, [
    state.highestStage,
    state.terravoraUnlocked,
    state.reclaimedContinents,
    state.act1GuideSeen,
    storyQueue.length,
    activeDungeonRun,
    trialStage,
  ]);

  useEffect(() => {
    if (
      hasTerravoraUnlocked(state) &&
      !state.act2GuideSeen &&
      storyQueue.length === 0 &&
      !activeDungeonRun &&
      !trialStage
    ) {
      setAct1GuideOpen(true);
      setState((prev) =>
        prev.act2GuideSeen ? prev : { ...prev, act1GuideSeen: true, act2GuideSeen: true }
      );
    }
  }, [
    state.terravoraUnlocked,
    state.reclaimedContinents,
    state.highestStage,
    state.act2GuideSeen,
    storyQueue.length,
    activeDungeonRun,
    trialStage,
  ]);

  const applyExpAndRewards = useCallback(
    (prev: GameState, addGold: number, addExp: number, addShards: number): GameState => {
      const dynMaxHeroLv = getMaxHeroLevel(prev);
      const dynMaxRankIdx = getMaxRankIndex(prev);
      const rank = RANK_TIERS[Math.min(prev.rankIndex, dynMaxRankIdx)];
      const maxCap = Math.min(rank.cap, dynMaxHeroLv);
      const shrineMult = 1 + (prev.activatedShrines?.length ?? 0) * 0.05;
      const relicBonuses = computeRelicAndSetBonuses(
        prev.relics,
        normalizeRelicLoadoutState(prev)
      );
      const hearthGoldPct =
        prev.hearthBlessing && prev.hearthBlessing.battlesRemaining > 0
          ? prev.hearthBlessing.goldPct
          : 0;
      const heroTrait = prev.heroTraitId ? HERO_TRAIT_MAP[prev.heroTraitId] : undefined;
      const famTraitId =
        prev.activeFamiliarId && prev.familiarTraits
          ? prev.familiarTraits[prev.activeFamiliarId]
          : undefined;
      const famTrait = famTraitId ? FAMILIAR_TRAIT_MAP[famTraitId] : undefined;
      const traitIdx = sumTraitIndexBonus(prev.discoveredHeroTraits, prev.discoveredFamiliarTraits);
      const traitGoldPct =
        (heroTrait?.bonuses.goldPct ?? 0) + (famTrait?.bonuses.goldPct ?? 0) + traitIdx.goldPct;
      const traitExpPct = (heroTrait?.bonuses.expPct ?? 0) + (famTrait?.bonuses.expPct ?? 0);
      const goldMult = shrineMult + (relicBonuses.goldPct + hearthGoldPct + traitGoldPct) / 100;
      const expMult = shrineMult + (relicBonuses.expPct + traitExpPct) / 100;
      const scaledGold = Math.round(addGold * goldMult);
      const scaledExp = Math.round(addExp * expMult);

      let lv = Math.min(prev.level, dynMaxHeroLv);
      let exp = prev.exp + scaledExp;

      while (lv < maxCap) {
        const needed = getExpForNextLevel(lv);
        if (exp >= needed) {
          exp -= needed;
          lv += 1;
        } else {
          break;
        }
      }
      let overflowAdd = 0;
      if (lv >= dynMaxHeroLv) {
        lv = dynMaxHeroLv;
        overflowAdd = Math.max(0, exp);
        exp = 0;
      }

      return {
        ...prev,
        gold: prev.gold + scaledGold,
        starShards: prev.starShards + addShards,
        level: lv,
        exp,
        overflowExp: (prev.overflowExp ?? 0) + overflowAdd,
      };
    },
    []
  );

  const handleClaimCoopRewards = useCallback(
    (clearId: string, rewards: CoopRewardsPayload) => {
      if (!clearId || claimedCoopClearsRef.current.has(clearId)) return;
      claimedCoopClearsRef.current.add(clearId);
      setClaimedCoopClears((prev) => {
        const next = prev.includes(clearId) ? prev : [...prev, clearId].slice(-100);
        try {
          localStorage.setItem('sxs_claimed_coop_clears', JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });

      if (rewards.gearDungeonId) {
        const dungeonId = rewards.gearDungeonId;
        const diff: DungeonDifficulty =
          rewards.difficulty === 'insane' && dungeonId === 'obsidian_sunforge_core'
            ? 'insane'
            : rewards.difficulty === 'hard'
              ? 'hard'
              : 'normal';
        const totalStages = DUNGEON_CONFIGS[dungeonId].totalStages;
        const maxCleared = Math.max(
          1,
          Math.min(totalStages, rewards.maxClearedStageNum ?? totalStages)
        );
        const clearedStages = Math.max(1, rewards.clearedStages ?? maxCleared);
        const isFullClear = maxCleared >= totalStages;
        const breakdown = evaluateDungeonRank({
          dungeonId,
          difficulty: diff,
          clearedStages,
          maxClearedStageNum: maxCleared,
          elapsedSec: 0,
          remainingHpPct: 100,
          revives: 0,
        });
        const rolled = rollDungeonCompletionRewards({
          dungeonId,
          difficulty: diff,
          heroClass: state.heroClass,
          routeBonusGold: rewards.routeBonusGold ?? 0,
          routeBonusEssence: rewards.routeBonusEssence ?? 0,
          routeBonusShards: rewards.routeBonusShards ?? 0,
          breakdown,
        });
        const highRiskCount = Math.max(0, Math.min(6, rewards.highRiskClears ?? 0));
        const highRiskOutcomes = Array.from({ length: highRiskCount }, () =>
          rollHighRiskRoomGearOutcome(diff, state.heroClass, dungeonId)
        );
        const highRiskGear = highRiskOutcomes
          .map((o) => o.item)
          .filter((g): g is GearItem => Boolean(g));
        const highRiskShardGrants = highRiskOutcomes
          .map((o) => o.setShardGrant)
          .filter((g): g is SetShardGrant => Boolean(g));
        const newGear: GearItem[] = [
          ...(rolled.primaryGear ? [rolled.primaryGear] : []),
          ...(rolled.bonusGear ? [rolled.bonusGear] : []),
          ...highRiskGear,
        ];
        const allShardGrants = mergeSetShardGrants([
          ...(rolled.setShardGrants ?? []),
          ...highRiskShardGrants,
        ]);

        setState((prev) => {
          const gearOutcome = processIncomingGear(prev, newGear);
          const updated = applyExpAndRewards(
            prev,
            rolled.gold,
            rolled.exp,
            rolled.shards + gearOutcome.shardGain
          );
          const nextGearSetShards = { ...(prev.gearSetShards ?? {}) };
          for (const g of allShardGrants) {
            nextGearSetShards[g.setId] = (nextGearSetShards[g.setId] ?? 0) + g.amount;
          }
          const nextLiberated = isFullClear
            ? Array.from(new Set([...prev.liberatedNodes, dungeonId]))
            : prev.liberatedNodes;
          const nextContracts =
            isFullClear && dungeonId === 'sun_pyramid'
              ? Array.from(new Set([...prev.completedContracts, 'contract_terra_pyramid']))
              : prev.completedContracts;

          const prevClears = new Set<DungeonDifficulty>(prev.dungeonClears?.[dungeonId] ?? []);
          if (isFullClear) {
            prevClears.add('normal');
            if (diff === 'hard' || diff === 'insane') prevClears.add('hard');
            if (diff === 'insane') prevClears.add('insane');
          }

          return {
            ...updated,
            ...addDailyProgress(prev, { cathedral_floors: 2 }),
            prayerSeals: updated.prayerSeals + rolled.seals,
            skillEssence: updated.skillEssence + rolled.essence,
            materials: {
              ...updated.materials,
              ore: updated.materials.ore + rolled.ore + gearOutcome.oreGain,
              refinedOre:
                updated.materials.refinedOre + rolled.refinedOre + gearOutcome.refinedOreGain,
              astralOre: (updated.materials.astralOre ?? 0) + rolled.astralOre,
              stone: (updated.materials.stone ?? 0) + rolled.stone,
              spiritDew: (updated.materials.spiritDew ?? 0) + (rolled.spiritDew ?? 0),
              soulFruit: (updated.materials.soulFruit ?? 0) + (rolled.soulFruit ?? 0),
            },
            inventory: gearOutcome.inventory,
            gearSetShards: nextGearSetShards,
            liberatedNodes: nextLiberated,
            completedContracts: nextContracts,
            dungeonClears: {
              ...(prev.dungeonClears ?? {}),
              [dungeonId]: Array.from(prevClears),
            },
            codexGear: Array.from(new Set([...(prev.codexGear ?? []), ...gearOutcome.codexTokens])),
            lockTokens: (prev.lockTokens ?? 0) + (rolled.lockstones ?? 0),
            classBadges: {
              ...updated.classBadges,
              [updated.heroClass]: (updated.classBadges[updated.heroClass] ?? 0) + 2,
            },
            statsTracker: {
              ...updated.statsTracker,
              bosses: updated.statsTracker.bosses + (isFullClear ? 1 : 0),
            },
          };
        });

        sound.playChestFanfare();
        const gearSummary = newGear
          .map(
            (g) =>
              `[${RARITY_CONFIG[g.rarity].label}] ${g.name}${g.gearLevel ? ` Lv.${g.gearLevel}` : ''}`
          )
          .join(' + ');
        const shardSummary = allShardGrants
          .map((g) => `+${g.amount} ${getGearSetDisplayName(g.setId)} Shards`)
          .join(' + ');
        const rewardSummary = [gearSummary, shardSummary].filter(Boolean).join(' · ');
        const lockNote = rolled.lockstones > 0 ? ` · +${rolled.lockstones} Lockstone` : '';
        showToast(`Rank ${rolled.breakdown.rank} Cleared! ${rewardSummary}${lockNote}`);
        return;
      }

      const gemDrops = rewards.gemDrops
        ? Array.from(
            { length: rewards.gemDrops },
            () => EARTH_BORN_GEMS[Math.floor(Math.random() * EARTH_BORN_GEMS.length)]
          )
        : [];
      const prismGain = Math.max(0, Math.floor(rewards.abyssalPrisms ?? 0));
      const nyxorTier: AbyssalAscentTier =
        rewards.bossId === 'coop_nyxor_evo2'
          ? 3
          : rewards.bossId === 'coop_nyxor_evo1'
            ? 2
            : 1;

      setState((prev) => {
        const nextGemBag =
          gemDrops.length > 0
            ? gemDrops.reduce<Record<string, number>>(
                (acc, g) => ({ ...acc, [g.id]: (acc[g.id] ?? 0) + 1 }),
                { ...(prev.gemBag ?? {}) }
              )
            : prev.gemBag;
        return {
          ...prev,
          gemBag: nextGemBag,
          abyssalAscentTierCleared: Math.max(prev.abyssalAscentTierCleared ?? 0, nyxorTier),
          abyssalAscentClears: (prev.abyssalAscentClears ?? 0) + 1,
          materials: {
            ...prev.materials,
            abyssalPrism: (prev.materials.abyssalPrism ?? 0) + prismGain,
          },
          statsTracker: {
            ...prev.statsTracker,
            bosses: prev.statsTracker.bosses + 1,
          },
        };
      });

      sound.playChestFanfare();
      const parts: string[] = [];
      if (gemDrops.length > 0) {
        parts.push(`+${gemDrops.length} Weapon Gem${gemDrops.length > 1 ? 's' : ''}`);
      }
      if (prismGain > 0) {
        parts.push(`+${prismGain} Abyssal Prism${prismGain > 1 ? 's' : ''}`);
      }
      showToast(`Claimed ${parts.join(' · ') || 'Umbral Maelstrom spoils'}`);
    },
    [applyExpAndRewards, showToast, state.heroClass]
  );

  const handleVictoryRewards = useCallback(
    (rewards: {
      gold: number;
      exp: number;
      shards: number;
      essence?: number;
      ore?: number;
      refinedOre?: number;
      astralOre?: number;
      abyssalPrism?: number;
      wood?: number;
      stone?: number;
      seals?: number;
      spiritDew?: number;
      soulFruit?: number;
      fortuneKeys?: number;
      promoMaterial?: { key: PelagosPromoMaterialKey; count: number };
      potionIngredient?: { key: ContinentIngredientKey; count: number };
      isBoss: boolean;
      stageClearedId?: number;
      cathedralFloorCleared?: number;
      minesSubFloorCleared?: number;
      skyPagodaTierCleared?: number;
      frostspireDifficulty?: 'normal' | 'hard';
      frostspireCrests?: number;
      lockstones?: number;
      rerollTokens?: number;
      droppedGear?: GearItem;
      isTrial?: boolean;
      defeatedEnemyName?: string;
      defeatedEnemyNames?: string[];
    }) => {
      const defeatedContinentId = trialStage?.isContinentBoss ? trialStage.continentId : undefined;
      const completedContractId = trialStage?.contractId;
      const clearedOutpostId = trialStage?.outpostId;
      const suppressFaction = trialStage?.suppressFaction;
      const isWarWaveVictory = Boolean(trialStage?.code?.startsWith('WAR W'));
      if (isWarWaveVictory && state.activeFactionWar) {
        setState((prev) => {
          if (!prev.activeFactionWar) return prev;
          const breakdown = computeWarTroopBreakdown(prev, prev.activeFactionWar);
          const next = resolveWarWaveAfterBattle(prev.activeFactionWar, breakdown.effectivePower, true);
          return { ...prev, activeFactionWar: next };
        });
        setShowFactionWarModal(true);
      }
      const isMegacamp = Boolean(clearedOutpostId && clearedOutpostId.startsWith('megacamp_'));
      const liberatedNodeId = trialStage?.liberateNodeId;
      const trialLiberateOnClearId = trialStage?.liberateOnClearId;
      const clearedThreatTownId = trialStage?.threatTownId;
      const recaptureTroops = trialStage?.threatRecaptureTroops ?? 0;
      const defeatedMercenaryId = trialStage?.mercenaryId;
      const defeatedOrderNodeId = trialStage?.orderNodeId;
      const isAbyssalAscent = Boolean(trialStage?.isAbyssalAscent);
      const abyssalSurgeTier = (trialStage?.abyssalSurgeTier ?? 1) as AbyssalAscentTier;
      const abyssalSurgeDef = isAbyssalAscent ? getAbyssalAscentSurgeDef(abyssalSurgeTier) : null;
      const abyssalGemDrops = abyssalSurgeDef
        ? Array.from({ length: abyssalSurgeDef.gemDrops }, () => {
            const pick = EARTH_BORN_GEMS[Math.floor(Math.random() * EARTH_BORN_GEMS.length)];
            return pick;
          })
        : [];
      const encounterLabel = trialStage?.encounterLabel;
      const trialStageName = trialStage?.name;
      const frostspireDifficulty = rewards.frostspireDifficulty ?? trialStage?.dungeonDifficulty;
      const autoClimbCathedral = Boolean(
        rewards.cathedralFloorCleared &&
          rewards.cathedralFloorCleared < CATHEDRAL_TOTAL_FLOORS &&
          state.cathedralAutoClimb
      );
      const autoDescendMines = Boolean(
        rewards.minesSubFloorCleared &&
          rewards.minesSubFloorCleared < MINES_TOTAL_SUBFLOORS &&
          state.minesAutoClimb
      );
      const autoClimbSkyPagoda = Boolean(
        rewards.skyPagodaTierCleared &&
          rewards.skyPagodaTierCleared < SKY_PAGODA_TOTAL_TIERS &&
          state.skyPagodaAutoClimb
      );
      const predictedWaterFallen =
        state.reclaimedContinents.includes('water') || defeatedContinentId === 'water';
      const predictedPermHq = isMegacamp && predictedWaterFallen;
      const isFirstStoryClear = Boolean(
        rewards.stageClearedId !== undefined &&
          rewards.stageClearedId >= state.highestStage &&
          !rewards.isTrial &&
          !rewards.cathedralFloorCleared &&
          !rewards.minesSubFloorCleared &&
          !rewards.skyPagodaTierCleared
      );
      const effectiveGold = isFirstStoryClear ? Math.round(rewards.gold * 2.5) : rewards.gold;
      const effectiveExp = isFirstStoryClear ? Math.round(rewards.exp * 2.5) : rewards.exp;
      const effectiveShards = isFirstStoryClear ? Math.round(rewards.shards * 1.5) : rewards.shards;
      const predictedUpdated = applyExpAndRewards(
        state,
        effectiveGold,
        effectiveExp,
        effectiveShards
      );
      const isAct2BossDrop = Boolean(
        rewards.isBoss &&
          hasTerravoraUnlocked(state) &&
          (trialStage?.continentId === 'earth' ||
            (rewards.minesSubFloorCleared !== undefined && rewards.minesSubFloorCleared % 5 === 0) ||
            (rewards.stageClearedId !== undefined &&
              STAGES.find((s) => s.id === rewards.stageClearedId)?.continentId === 'earth'))
      );
      const specialSealGain = isAct2BossDrop && Math.random() < 0.45 ? 1 : 0;

      setState((prev) => {
        const firstClearPrev = Boolean(
          rewards.stageClearedId !== undefined &&
            rewards.stageClearedId >= prev.highestStage &&
            !rewards.isTrial &&
            !rewards.cathedralFloorCleared &&
            !rewards.minesSubFloorCleared &&
            !rewards.skyPagodaTierCleared
        );
        const updated = applyExpAndRewards(
          prev,
          firstClearPrev ? Math.round(rewards.gold * 2.5) : rewards.gold,
          firstClearPrev ? Math.round(rewards.exp * 2.5) : rewards.exp,
          firstClearPrev ? Math.round(rewards.shards * 1.5) : rewards.shards
        );
        const stageClearedId = rewards.stageClearedId;
        const canEnterTerravora = hasTerravoraUnlocked(prev);
        const maxStageCap = canEnterTerravora ? STAGES.length : 56;
        const nextHighest =
          stageClearedId !== undefined && stageClearedId >= prev.highestStage
            ? Math.min(maxStageCap, stageClearedId + 1)
            : prev.highestStage;
        const nextStoryStage =
          stageClearedId !== undefined
            ? STAGES.find((s) => s.id === stageClearedId + 1)
            : undefined;
        const canAdvanceByLevel =
          Boolean(nextStoryStage) &&
          (nextStoryStage!.continentId !== 'earth' || canEnterTerravora);
        const shouldAutoAdvance =
          stageClearedId !== undefined &&
          (prev.autoAdvance ?? true) &&
          canAdvanceByLevel &&
          stageClearedId < maxStageCap;
        const nextCurrentStage = shouldAutoAdvance
          ? Math.min(nextHighest, (stageClearedId ?? prev.currentStage) + 1)
          : prev.currentStage;
        const primaryGearOutcome = processIncomingGear(
          prev,
          rewards.droppedGear ? [rewards.droppedGear] : []
        );
        const nextInventory = primaryGearOutcome.inventory;
        const clearedStoryStage = rewards.stageClearedId
          ? STAGES.find((s) => s.id === rewards.stageClearedId)
          : undefined;
        const reclaimedFromStory =
          clearedStoryStage?.liberateOnClearId === 'earth_harbinger'
            ? 'earth'
            : clearedStoryStage?.liberateOnClearId === 'air_harbinger'
            ? 'air'
            : undefined;
        const reclaimedTarget = defeatedContinentId ?? reclaimedFromStory;
        const nextReclaimed =
          reclaimedTarget && !prev.reclaimedContinents.includes(reclaimedTarget)
            ? [...prev.reclaimedContinents, reclaimedTarget]
            : prev.reclaimedContinents;
        const waterBossFallen = nextReclaimed.includes('water');
        const permHqClear = isMegacamp && waterBossFallen;
        const isDailyContractWin = Boolean(
          completedContractId && completedContractId.startsWith('daily_contract_')
        );
        const effDayKeyForWin = getEffectiveDailyKey(prev);
        const nextDailyContracts = isDailyContractWin && completedContractId
          ? Array.from(
              new Set([
                ...(prev.dailyContractsDay === effDayKeyForWin
                  ? prev.dailyContractsCompleted ?? []
                  : []),
                completedContractId,
              ])
            )
          : prev.dailyContractsDay === effDayKeyForWin
          ? prev.dailyContractsCompleted ?? []
          : [];
        const nextContracts =
          completedContractId &&
          !isDailyContractWin &&
          !prev.completedContracts.includes(completedContractId)
            ? [...prev.completedContracts, completedContractId]
            : prev.completedContracts;
        const storyOutpostClear = clearedStoryStage?.liberateOnClearId?.startsWith('outpost_')
          ? clearedStoryStage.liberateOnClearId
          : undefined;
        const outpostAddId =
          clearedOutpostId && (!isMegacamp || permHqClear)
            ? clearedOutpostId
            : storyOutpostClear;
        const nextOutposts =
          outpostAddId && !prev.clearedOutposts.includes(outpostAddId)
            ? [...prev.clearedOutposts, outpostAddId]
            : prev.clearedOutposts;

        const newlyFreed: string[] = [];
        if (liberatedNodeId && (!isMegacamp || permHqClear)) newlyFreed.push(liberatedNodeId);
        if (trialLiberateOnClearId) newlyFreed.push(trialLiberateOnClearId);
        if (clearedOutpostId && (!isMegacamp || permHqClear)) newlyFreed.push(clearedOutpostId);
        if (clearedStoryStage?.liberateOnClearId) {
          newlyFreed.push(clearedStoryStage.liberateOnClearId);
          if (clearedStoryStage.liberateOnClearId === 'ironroot_bastion') {
            newlyFreed.push('ironroot_bastion_8');
          }
          if (clearedStoryStage.liberateOnClearId === 'earth_harbinger') {
            newlyFreed.push('split_mesa_crag');
          }
          if (clearedStoryStage.liberateOnClearId === 'air_harbinger') {
            newlyFreed.push('fallen_aether_crown');
          }
        }
        if (completedContractId === 'contract_frostcrown') newlyFreed.push('frostcrown_spire');
        if (clearedThreatTownId) {
          newlyFreed.push(clearedThreatTownId === 'valenport' ? 'valenport_prologue' : clearedThreatTownId);
        }
        const nextLiberated = Array.from(new Set([...prev.liberatedNodes, ...newlyFreed]));

        const shouldUnlockFamiliar = !prev.familiarUnlocked && nextHighest >= 18;
        const nextFamiliarUnlocked = prev.familiarUnlocked || shouldUnlockFamiliar;
        // Spirit Grove opens after breaking the Siege of Valenport, but no free familiar is gifted.
        const nextOwnedFamiliars = prev.ownedFamiliars;
        const nextActiveFamiliarId = prev.activeFamiliarId;

        const nextRaidSuppressionUntil =
          isMegacamp && suppressFaction && !permHqClear
            ? {
                ...(prev.raidSuppressionUntil ?? {}),
                [suppressFaction]: Date.now() + MEGACAMP_SUPPRESS_DURATION_MS,
              }
            : prev.raidSuppressionUntil;

        let nextTownThreats = prev.townThreats ?? {};
        if (clearedThreatTownId && nextTownThreats[clearedThreatTownId]) {
          nextTownThreats = { ...nextTownThreats };
          delete nextTownThreats[clearedThreatTownId];
        }
        if (clearedOutpostId) {
          const filtered: Record<string, TownThreatState> = {};
          Object.entries(nextTownThreats).forEach(([tId, th]) => {
            if (isMegacamp && suppressFaction && th.status === 'raid') {
              if (
                suppressFaction === 'bandits' &&
                th.factionId === 'bandits'
              ) {
                return;
              }
              if (
                suppressFaction === 'darkness' &&
                (th.factionId === 'darkness' || th.factionId === 'chaos_control')
              ) {
                return;
              }
            }
            const source = th.sourceCampId ?? getSourceCampForTown(tId);
            if (!isMegacamp && th.status === 'raid' && source === clearedOutpostId) {
              return;
            }
            filtered[tId] = th;
          });
          nextTownThreats = filtered;
        }

        // Deduct required Reserve T1 troops when recapturing a fallen town (half survive into garrison)
        let nextArmyReserve = prev.armyReserve;
        let nextTownGarrisons = prev.townGarrisons ?? {};
        if (clearedThreatTownId && recaptureTroops > 0) {
          const res = normalizeTroops(prev.armyReserve);
          const garr = { ...nextTownGarrisons };
          const curTownGar = normalizeTroops(garr[clearedThreatTownId]);
          const deployed = createEmptyTroops();
          let rem = recaptureTroops;
          const unitPriority: TroopUnitId[] = ['swordsman', 'ranger', 'mage', 'assassin', 'cavalry'];
          for (const uid of unitPriority) {
            if (rem <= 0) break;
            const take = Math.min(res[uid], rem);
            if (take > 0) {
              res[uid] -= take;
              deployed[uid] += take;
              rem -= take;
            }
          }
          const hubObj = CONTINENTS.flatMap((c) => c.settlements ?? []).find(
            (s) => s.id === clearedThreatTownId
          );
          const cap = getTownGarrisonCap(
            hubObj?.tier ?? 'settlement',
            prev.settlementLevels?.[clearedThreatTownId] ?? 1
          );
          let townCount = getTotalTroopCount(curTownGar);
          for (const uid of TROOP_UNIT_IDS) {
            const survivors = Math.floor(deployed[uid] * 0.5);
            const room = Math.max(0, cap - townCount);
            const addGar = Math.min(survivors, room);
            curTownGar[uid] += addGar;
            townCount += addGar;
          }
          garr[clearedThreatTownId] = curTownGar;
          nextArmyReserve = res;
          nextTownGarrisons = garr;
        }

        const badgeGain = rewards.isBoss ? 2 : 0;
        const newGearTokens = rewards.droppedGear
          ? resolveGearCodexTokens(rewards.droppedGear)
          : [];
        const defeatedNames = Array.from(
          new Set(
            [
              ...(rewards.defeatedEnemyNames ?? []),
              ...(rewards.defeatedEnemyName ? [rewards.defeatedEnemyName] : []),
            ]
              .map((n) => n.trim())
              .filter(Boolean)
          )
        );
        const newEnemyIds = defeatedNames.flatMap((name) => resolveEnemyCodexIds(name));
        const nextCodexGear =
          newGearTokens.length > 0
            ? Array.from(new Set([...(prev.codexGear ?? []), ...newGearTokens]))
            : prev.codexGear ?? [];
        const nextCodexEnemies =
          newEnemyIds.length > 0
            ? Array.from(new Set([...(prev.codexEnemies ?? []), ...newEnemyIds]))
            : prev.codexEnemies ?? [];
        const nextCodexEnemyNames =
          defeatedNames.length > 0
            ? Array.from(
                new Set([
                  ...(prev.codexEnemyNames ?? []),
                  ...defeatedNames.map((n) => n.toLowerCase()),
                ])
              )
            : prev.codexEnemyNames ?? [];

        const nextCathedralHighest = rewards.cathedralFloorCleared
          ? Math.max(prev.cathedralHighestFloor ?? 0, rewards.cathedralFloorCleared)
          : prev.cathedralHighestFloor ?? 0;
        const nextMinesHighest = rewards.minesSubFloorCleared
          ? Math.max(prev.minesHighestSubFloor ?? 0, rewards.minesSubFloorCleared)
          : prev.minesHighestSubFloor ?? 0;
        const nextSkyPagodaHighest = rewards.skyPagodaTierCleared
          ? Math.max(prev.skyPagodaHighestTier ?? 0, rewards.skyPagodaTierCleared)
          : prev.skyPagodaHighestTier ?? 0;

        const promoAdd = rewards.promoMaterial;

        const nextDefeatedMercenaries =
          defeatedMercenaryId && !(prev.defeatedMercenaries ?? []).includes(defeatedMercenaryId)
            ? [...(prev.defeatedMercenaries ?? []), defeatedMercenaryId]
            : prev.defeatedMercenaries ?? [];
        const nextDiscoveredMercenaries =
          defeatedMercenaryId && !(prev.discoveredMercenaries ?? []).includes(defeatedMercenaryId)
            ? [...(prev.discoveredMercenaries ?? []), defeatedMercenaryId]
            : prev.discoveredMercenaries ?? [];

        const mercPerks = getMercenarySealPerks(nextDefeatedMercenaries);
        const mercDef = defeatedMercenaryId ? getMercenaryById(defeatedMercenaryId) : undefined;
        const prevHeatForMerc = Math.max(0, Math.min(5, Math.round(prev.bountyHeat ?? 1)));
        const huntingCountForMerc = (prev.activeMercenaries ?? []).filter(
          (m) => m.mode === 'hunting'
        ).length;
        const mercScaled = mercDef
          ? getMercenaryScaledRewards(mercDef, prevHeatForMerc, huntingCountForMerc)
          : null;

        const bonusMercGold = defeatedMercenaryId
          ? Math.round((rewards.gold * mercPerks.goldBonusPct) / 100)
          : 0;
        const bonusMercShards = defeatedMercenaryId ? mercPerks.shardBonus : 0;
        const finalSealsGain = mercScaled
          ? Math.max(rewards.seals ?? 0, mercScaled.seals)
          : rewards.seals ?? 0;
        const finalEssenceGain = mercScaled
          ? Math.max(rewards.essence ?? 0, mercScaled.essence)
          : rewards.essence ?? 0;
        const finalOreGain = mercScaled
          ? Math.max(rewards.ore ?? 0, mercScaled.ore)
          : rewards.ore ?? 0;
        const finalRefinedOreGain = mercScaled
          ? Math.max(rewards.refinedOre ?? 0, mercScaled.refinedOre)
          : rewards.refinedOre ?? 0;
        const finalSpiritDewGain = (rewards.spiritDew ?? 0) + (mercScaled?.spiritDew ?? 0);
        const finalSoulFruitGain = (rewards.soulFruit ?? 0) + (mercScaled?.soulFruit ?? 0);
        const finalLockstoneGain = (rewards.lockstones ?? 0) + (mercScaled?.lockstones ?? 0);
        const clearedMaterialId =
          trialStage && trialStage.id >= 91 && trialStage.id <= 96 ? trialStage.id : null;
        const nextClearedMaterialDungeons =
          clearedMaterialId !== null &&
          !(prev.clearedMaterialDungeons ?? []).includes(clearedMaterialId)
            ? [...(prev.clearedMaterialDungeons ?? []), clearedMaterialId]
            : prev.clearedMaterialDungeons ?? [];

        let finalInventory = nextInventory;
        let finalCodexGear = nextCodexGear;
        let bonusGearOutcome = {
          oreGain: primaryGearOutcome.oreGain,
          refinedOreGain: primaryGearOutcome.refinedOreGain,
          shardGain: primaryGearOutcome.shardGain,
        };
        if (
          defeatedMercenaryId &&
          !rewards.droppedGear &&
          mercPerks.lootLuckPct > 0 &&
          Math.random() * 100 < mercPerks.lootLuckPct
        ) {
          const bonusSlots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
          const bonusSlot = bonusSlots[Math.floor(Math.random() * bonusSlots.length)];
          const allowChapter1Gear = nextHighest >= 18;
          const bonusDrop =
            updated.currentContinentId === 'earth'
              ? rollTerravoraCampaignGear({
                  slot: bonusSlot,
                  heroClass: updated.heroClass,
                  enemyLevel: Math.max(31, Math.min(75, updated.level)),
                  isBoss: true,
                })
              : rollLootFromTable(
                  allowChapter1Gear ? CHAPTER1_STORY_LOOT_TABLE : PROLOGUE_STORY_LOOT_TABLE,
                  bonusSlot,
                  1,
                  updated.heroClass,
                  allowChapter1Gear ? 1 : 0,
                  allowChapter1Gear ? 24 : 10
                );
          const procBonus = processIncomingGear({ ...prev, inventory: finalInventory }, [bonusDrop]);
          finalInventory = procBonus.inventory;
          finalCodexGear = Array.from(new Set([...finalCodexGear, ...procBonus.codexTokens]));
          bonusGearOutcome = {
            oreGain: bonusGearOutcome.oreGain + procBonus.oreGain,
            refinedOreGain: bonusGearOutcome.refinedOreGain + procBonus.refinedOreGain,
            shardGain: bonusGearOutcome.shardGain + procBonus.shardGain,
          };
        }

        let nextBountyHeat = Math.max(0, Math.min(5, Math.round(prev.bountyHeat ?? 1)));
        if (defeatedMercenaryId) {
          nextBountyHeat = Math.max(0, nextBountyHeat - 1);
        } else if (clearedOutpostId) {
          nextBountyHeat = Math.min(5, nextBountyHeat + 1);
        }

        const nextActiveMercs =
          !isPrologueCleared({ highestStage: nextHighest })
            ? []
            : defeatedMercenaryId || clearedOutpostId
            ? syncActiveMercenaries({
                ...updated,
                bountyHeat: nextBountyHeat,
                defeatedMercenaries: nextDefeatedMercenaries,
                activeMercenaries: (prev.activeMercenaries ?? []).filter(
                  (m) => m.id !== defeatedMercenaryId
                ),
              })
            : prev.activeMercenaries ?? [];

        const malakorEscapedNow =
          defeatedOrderNodeId === 'harb_malakor' && !hasTerravoraUnlocked(prev);
        const nextRevealedOrderNodes =
          defeatedOrderNodeId && !(prev.revealedOrderNodes ?? []).includes(defeatedOrderNodeId)
            ? [...(prev.revealedOrderNodes ?? []), defeatedOrderNodeId]
            : prev.revealedOrderNodes ?? [];
        const nextEscapedOrderNodes = malakorEscapedNow
          ? Array.from(new Set([...(prev.escapedOrderNodes ?? []), 'harb_malakor']))
          : defeatedOrderNodeId === 'harb_malakor'
          ? (prev.escapedOrderNodes ?? []).filter((id) => id !== 'harb_malakor')
          : prev.escapedOrderNodes ?? [];
        const nextDefeatedOrderNodes =
          defeatedOrderNodeId &&
          !malakorEscapedNow &&
          !(prev.defeatedOrderNodes ?? []).includes(defeatedOrderNodeId)
            ? [...(prev.defeatedOrderNodes ?? []), defeatedOrderNodeId]
            : prev.defeatedOrderNodes ?? [];

        const crestGain =
          mercDef
            ? getMercenaryClassCrestDrop(mercDef)
            : (rewards.isBoss || clearedOutpostId || clearedThreatTownId) && Math.random() < 0.4
            ? {
                unitId: TROOP_UNIT_IDS[Math.floor(Math.random() * TROOP_UNIT_IDS.length)],
                count: 1,
              }
            : null;
        const nextClassCrests = crestGain
          ? {
              ...normalizeTroops(prev.classCrests),
              [crestGain.unitId]:
                (normalizeTroops(prev.classCrests)[crestGain.unitId] ?? 0) + crestGain.count,
            }
          : prev.classCrests;

        let reserveAfterSiege = normalizeTroops(nextArmyReserve);
        if (prev.siegeBuff) {
          for (const uid of TROOP_UNIT_IDS) {
            reserveAfterSiege[uid] += prev.siegeBuff.units[uid] ?? 0;
          }
        }

        const toppedUp = prev.autoGarrisonTopUp
          ? applyAutoGarrisonTopUp({
              ...prev,
              armyReserve: reserveAfterSiege,
              townGarrisons: nextTownGarrisons,
              townThreats: nextTownThreats,
            })
          : { armyReserve: reserveAfterSiege, townGarrisons: nextTownGarrisons };

        const nextBuff = prev.activeCauldronBuff
          ? prev.activeCauldronBuff.battlesRemaining > 1
            ? {
                ...prev.activeCauldronBuff,
                battlesRemaining: prev.activeCauldronBuff.battlesRemaining - 1,
              }
            : null
          : null;

        const nextEarthBlessing = prev.earthBlessing
          ? prev.earthBlessing.battlesRemaining > 1
            ? {
                ...prev.earthBlessing,
                battlesRemaining: prev.earthBlessing.battlesRemaining - 1,
              }
            : null
          : null;

        const dailyIncrements: Partial<Record<DailyBountyMetric, number>> = {};
        if (
          rewards.cathedralFloorCleared ||
          rewards.minesSubFloorCleared ||
          rewards.skyPagodaTierCleared
        ) {
          dailyIncrements.cathedral_floors = 1;
        }
        if (clearedMaterialId !== null) dailyIncrements.material_clears = 1;
        if (defeatedMercenaryId) dailyIncrements.mercenaries = 1;
        if (clearedThreatTownId || clearedOutpostId || liberatedNodeId) {
          dailyIncrements.town_actions = 1;
        }
        if (rewards.isBoss) {
          dailyIncrements.bosses = 1;
        }
        if (completedContractId) {
          dailyIncrements.contracts = 1;
        }
        const dailyPatch = addDailyProgress(prev, dailyIncrements);

        const nextHearthBlessing = prev.hearthBlessing
          ? prev.hearthBlessing.battlesRemaining > 1
            ? {
                ...prev.hearthBlessing,
                battlesRemaining: prev.hearthBlessing.battlesRemaining - 1,
              }
            : null
          : null;
        const prologueKeyBonus = !isPrologueCleared(prev) && nextHighest >= 18 ? 1 : 0;
        const isStoryReclear =
          stageClearedId !== undefined &&
          (stageClearedId < prev.highestStage ||
            (stageClearedId === 56 && prev.reclaimedContinents.includes('water')) ||
            (stageClearedId === STAGES.length && prev.reclaimedContinents.includes('earth')));

        const nextStateDraft: GameState = {
          ...updated,
          ...dailyPatch,
          energy: isStoryReclear ? Math.max(0, (prev.energy ?? 0) - 1) : prev.energy ?? 0,
          activeCauldronBuff: nextBuff,
          earthBlessing: nextEarthBlessing,
          hearthBlessing: nextHearthBlessing,
          siegeBuff: null,
          classCrests: nextClassCrests,
          gold: updated.gold + bonusMercGold,
          starShards: updated.starShards + bonusMercShards + bonusGearOutcome.shardGain,
          prayerSeals: updated.prayerSeals + finalSealsGain,
          specialPrayerSeals: (prev.specialPrayerSeals ?? 0) + specialSealGain,
          skillEssence: updated.skillEssence + finalEssenceGain,
          fortuneKeys:
            (prev.fortuneKeys ?? 0) + (rewards.fortuneKeys ?? 0) + prologueKeyBonus,
          materials: {
            ...updated.materials,
            ore: updated.materials.ore + finalOreGain + bonusGearOutcome.oreGain,
            refinedOre:
              updated.materials.refinedOre +
              finalRefinedOreGain +
              bonusGearOutcome.refinedOreGain,
            astralOre:
              (updated.materials.astralOre ?? 0) +
              (rewards.astralOre ?? 0) +
              (mercScaled?.astralOre ?? 0) +
              (defeatedMercenaryId ? mercPerks.astralOreBonus : 0),
            wood: (updated.materials.wood ?? 0) + (rewards.wood ?? 0),
            stone: (updated.materials.stone ?? 0) + (rewards.stone ?? 0),
            seaGlass:
              (updated.materials.seaGlass ?? 0) +
              (promoAdd?.key === 'seaGlass' ? promoAdd.count : 0),
            coralAmber:
              (updated.materials.coralAmber ?? 0) +
              (promoAdd?.key === 'coralAmber' ? promoAdd.count : 0),
            abyssalPearl:
              (updated.materials.abyssalPearl ?? 0) +
              (promoAdd?.key === 'abyssalPearl' ? promoAdd.count : 0),
            ochreShard:
              (updated.materials.ochreShard ?? 0) +
              (promoAdd?.key === 'ochreShard' ? promoAdd.count : 0),
            ironrootAmber:
              (updated.materials.ironrootAmber ?? 0) +
              (promoAdd?.key === 'ironrootAmber' ? promoAdd.count : 0),
            slagQuartz:
              (updated.materials.slagQuartz ?? 0) +
              (promoAdd?.key === 'slagQuartz' ? promoAdd.count : 0),
            basaltCore:
              (updated.materials.basaltCore ?? 0) +
              (promoAdd?.key === 'basaltCore' ? promoAdd.count : 0),
            sunforgeRelic:
              (updated.materials.sunforgeRelic ?? 0) +
              (promoAdd?.key === 'sunforgeRelic' ? promoAdd.count : 0),
            spiritDew: (updated.materials.spiritDew ?? 0) + finalSpiritDewGain,
            soulFruit: (updated.materials.soulFruit ?? 0) + finalSoulFruitGain,
            emberRoot:
              (updated.materials.emberRoot ?? 0) +
              (rewards.potionIngredient?.key === 'emberRoot' ? rewards.potionIngredient.count : 0),
            tideKelp:
              (updated.materials.tideKelp ?? 0) +
              (rewards.potionIngredient?.key === 'tideKelp' ? rewards.potionIngredient.count : 0),
            iceDew:
              (updated.materials.iceDew ?? 0) +
              (rewards.potionIngredient?.key === 'iceDew' ? rewards.potionIngredient.count : 0),
            abyssalPrism: (updated.materials.abyssalPrism ?? 0) + (rewards.abyssalPrism ?? 0),
          },
          currentStage: nextCurrentStage,
          highestStage: nextHighest,
          inventory: finalInventory,
          reclaimedContinents: nextReclaimed,
          completedContracts: nextContracts,
          dailyContractsDay: effDayKeyForWin,
          dailyContractsCompleted: nextDailyContracts,
          clearedOutposts: nextOutposts,
          liberatedNodes: nextLiberated,
          familiarUnlocked: nextFamiliarUnlocked,
          ownedFamiliars: nextOwnedFamiliars,
          activeFamiliarId: nextActiveFamiliarId,
          raidSuppressionUntil: nextRaidSuppressionUntil,
          townThreats: nextTownThreats,
          lastRaidRollAt: clearedThreatTownId ? Date.now() : prev.lastRaidRollAt,
          armyReserve: toppedUp.armyReserve,
          townGarrisons: toppedUp.townGarrisons,
          codexGear: finalCodexGear,
          codexEnemies: nextCodexEnemies,
          codexEnemyNames: nextCodexEnemyNames,
          cathedralHighestFloor: nextCathedralHighest,
          minesHighestSubFloor: nextMinesHighest,
          skyPagodaHighestTier: nextSkyPagodaHighest,
          frostspireNormalCleared: Boolean(
            prev.frostspireNormalCleared ||
              frostspireDifficulty === 'normal' ||
              frostspireDifficulty === 'hard'
          ),
          frostspireHardCleared: Boolean(
            prev.frostspireHardCleared || frostspireDifficulty === 'hard'
          ),
          frostspireCrests: (prev.frostspireCrests ?? 0) + (rewards.frostspireCrests ?? 0),
          lockTokens: (prev.lockTokens ?? 0) + finalLockstoneGain,
          rerollTokens: (prev.rerollTokens ?? 0) + (rewards.rerollTokens ?? 0),
          clearedMaterialDungeons: nextClearedMaterialDungeons,
          bountyHeat: nextBountyHeat,
          discoveredMercenaries: nextDiscoveredMercenaries,
          defeatedMercenaries: nextDefeatedMercenaries,
          activeMercenaries: nextActiveMercs,
          revealedOrderNodes: nextRevealedOrderNodes,
          escapedOrderNodes: nextEscapedOrderNodes,
          defeatedOrderNodes: nextDefeatedOrderNodes,
          gemBag:
            abyssalGemDrops.length > 0
              ? abyssalGemDrops.reduce<Record<string, number>>(
                  (acc, g) => ({ ...acc, [g.id]: (acc[g.id] ?? 0) + 1 }),
                  { ...(prev.gemBag ?? {}) }
                )
              : prev.gemBag,
          abyssalAscentTierCleared: isAbyssalAscent
            ? Math.max(prev.abyssalAscentTierCleared ?? 0, abyssalSurgeTier)
            : prev.abyssalAscentTierCleared ?? 0,
          abyssalAscentClears: isAbyssalAscent
            ? (prev.abyssalAscentClears ?? 0) + 1
            : prev.abyssalAscentClears ?? 0,
          classBadges: {
            ...updated.classBadges,
            [updated.heroClass]: (updated.classBadges[updated.heroClass] ?? 0) + badgeGain,
          },
          statsTracker: {
            ...updated.statsTracker,
            bosses: updated.statsTracker.bosses + (rewards.isBoss ? 1 : 0),
          },
        };

        if (
          nextCathedralHighest > (prev.cathedralHighestFloor ?? 0) ||
          nextMinesHighest > (prev.minesHighestSubFloor ?? 0) ||
          nextSkyPagodaHighest > (prev.skyPagodaHighestTier ?? 0)
        ) {
          const floorLabel =
            nextCathedralHighest > (prev.cathedralHighestFloor ?? 0)
              ? `Cathedral Floor ${nextCathedralHighest}`
              : nextMinesHighest > (prev.minesHighestSubFloor ?? 0)
              ? `Deep Mines Sub-Floor ${nextMinesHighest}`
              : `Sky Pagoda Tier ${nextSkyPagodaHighest}`;
          window.setTimeout(() => {
            setFloorBlessingChoices({
              label: floorLabel,
              choices: rollThreeFloorBlessings(),
            });
          }, 0);
        }

        if (!prev.act1FinaleClaimed && isAct1FullyLiberated(nextStateDraft)) {
          const finaleSlots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
          const finaleSlot = finaleSlots[Math.floor(Math.random() * finaleSlots.length)];
          const finaleRelic = createGearItem(
            finaleSlot,
            'legendary',
            1,
            nextStateDraft.heroClass,
            1,
            30
          );
          const finaleOutcome = processIncomingGear(nextStateDraft, [finaleRelic]);
          return {
            ...nextStateDraft,
            act1FinaleClaimed: true,
            gold: nextStateDraft.gold + 1200,
            starShards: nextStateDraft.starShards + 40 + finaleOutcome.shardGain,
            prayerSeals: nextStateDraft.prayerSeals + 2,
            skillEssence: nextStateDraft.skillEssence + 15,
            materials: {
              ...nextStateDraft.materials,
              ore: nextStateDraft.materials.ore + finaleOutcome.oreGain,
              refinedOre: nextStateDraft.materials.refinedOre + finaleOutcome.refinedOreGain,
              astralOre: (nextStateDraft.materials.astralOre ?? 0) + 5,
            },
            inventory: finaleOutcome.inventory,
            codexGear: Array.from(
              new Set([...(nextStateDraft.codexGear ?? []), ...finaleOutcome.codexTokens])
            ),
          };
        }

        return nextStateDraft;
      });

      if (
        autoClimbCathedral &&
        rewards.cathedralFloorCleared &&
        rewards.cathedralFloorCleared < CATHEDRAL_TOTAL_FLOORS
      ) {
        const nextFloor = rewards.cathedralFloorCleared + 1;
        setTrialStage({
          ...createCathedralStageDef(nextFloor),
          continentId: 'water',
        });
      } else if (
        autoDescendMines &&
        rewards.minesSubFloorCleared &&
        rewards.minesSubFloorCleared < MINES_TOTAL_SUBFLOORS
      ) {
        const nextDepth = rewards.minesSubFloorCleared + 1;
        setTrialStage(createMinesStageDef(nextDepth));
      } else if (
        autoClimbSkyPagoda &&
        rewards.skyPagodaTierCleared &&
        rewards.skyPagodaTierCleared < SKY_PAGODA_TOTAL_TIERS
      ) {
        const nextTier = rewards.skyPagodaTierCleared + 1;
        setTrialStage(buildSkyPagodaStageDef(nextTier));
      }

      const willClaimAct1Finale = Boolean(
        !state.act1FinaleClaimed &&
          isAct1FullyLiberated({
            ...state,
            reclaimedContinents:
              defeatedContinentId && !state.reclaimedContinents.includes(defeatedContinentId)
                ? [...state.reclaimedContinents, defeatedContinentId]
                : state.reclaimedContinents,
            clearedOutposts:
              clearedOutpostId && (!isMegacamp || predictedPermHq) && !state.clearedOutposts.includes(clearedOutpostId)
                ? [...state.clearedOutposts, clearedOutpostId]
                : state.clearedOutposts,
            liberatedNodes:
              clearedOutpostId && (!isMegacamp || predictedPermHq) && !state.liberatedNodes.includes(clearedOutpostId)
                ? [...state.liberatedNodes, clearedOutpostId]
                : state.liberatedNodes,
          })
      );

      const lootItems: Array<{ kind: ResourceKind; label: string }> = [];
      const displayGold = effectiveGold;
      const displayEssence = rewards.essence ?? 0;
      const displayOre = rewards.ore ?? 0;
      if (displayGold > 0) lootItems.push({ kind: 'gold', label: `+${formatCompact(displayGold)}` });
      if (effectiveShards > 0) lootItems.push({ kind: 'starShards', label: `+${effectiveShards}` });
      if (displayEssence > 0) lootItems.push({ kind: 'skillEssence', label: `+${displayEssence}` });
      if (displayOre > 0) lootItems.push({ kind: 'ore', label: `+${displayOre}` });
      if ((rewards.refinedOre ?? 0) > 0) lootItems.push({ kind: 'refinedOre', label: `+${rewards.refinedOre}` });
      if ((rewards.astralOre ?? 0) > 0) lootItems.push({ kind: 'astralOre', label: `+${rewards.astralOre}` });
      if ((rewards.abyssalPrism ?? 0) > 0) lootItems.push({ kind: 'abyssalPrism', label: `+${rewards.abyssalPrism}` });
      if ((rewards.wood ?? 0) > 0) lootItems.push({ kind: 'wood', label: `+${rewards.wood}` });
      if ((rewards.stone ?? 0) > 0) lootItems.push({ kind: 'stone', label: `+${rewards.stone}` });
      if ((rewards.seals ?? 0) > 0) lootItems.push({ kind: 'prayerSeals', label: `+${rewards.seals}` });
      if (specialSealGain > 0) lootItems.push({ kind: 'specialPrayerSeals', label: `+${specialSealGain}` });
      if ((rewards.spiritDew ?? 0) > 0) lootItems.push({ kind: 'spiritDew', label: `+${rewards.spiritDew}` });
      if ((rewards.soulFruit ?? 0) > 0) lootItems.push({ kind: 'soulFruit', label: `+${rewards.soulFruit}` });
      if ((rewards.lockstones ?? 0) > 0) lootItems.push({ kind: 'lockstone', label: `+${rewards.lockstones}` });
      if ((rewards.rerollTokens ?? 0) > 0) lootItems.push({ kind: 'rerollCrystal', label: `+${rewards.rerollTokens}` });
      if (rewards.promoMaterial) {
        lootItems.push({
          kind: rewards.promoMaterial.key,
          label: `+${rewards.promoMaterial.count}`,
        });
      }
      if (rewards.potionIngredient) {
        lootItems.push({
          kind: rewards.potionIngredient.key,
          label: `+${rewards.potionIngredient.count}`,
        });
      }

      const gearNoteParts: string[] = [];
      if (isFirstStoryClear) {
        gearNoteParts.push('First-Clear 2.5× EXP/Gold · 1.5× Shards!');
      }
      if (abyssalGemDrops.length > 0) {
        gearNoteParts.push(
          abyssalGemDrops.map((g) => `Gem: ${g.name}`).join(' + ')
        );
      }
      if (rewards.droppedGear) {
        gearNoteParts.push(
          `[${RARITY_CONFIG[rewards.droppedGear.rarity].label}] ${rewards.droppedGear.name}${
            rewards.droppedGear.gearLevel ? ` · Lv.${rewards.droppedGear.gearLevel}` : ''
          }`
        );
      }
      const gearNote = gearNoteParts.length > 0 ? gearNoteParts.join(' · ') : undefined;

      if (willClaimAct1Finale) {
        showLootBanner(
          'Pelagos 100% Liberated! · Champion Blessing',
          [
            { kind: 'gold', label: '+1,200' },
            { kind: 'starShards', label: '+40' },
            { kind: 'prayerSeals', label: '+2' },
            { kind: 'skillEssence', label: '+15' },
            { kind: 'astralOre', label: '+5' },
          ],
          '+10% HP & +10% ATK Passive · Pelagos Liberator Crest Unlocked'
        );
      } else if (defeatedMercenaryId) {
        const merc = getMercenaryById(defeatedMercenaryId);
        showLootBanner(
          merc ? `Bounty Claimed: ${merc.name}` : 'Mercenary Contract Completed',
          lootItems,
          gearNote
        );
      } else if (rewards.cathedralFloorCleared) {
        const climbNote =
          autoClimbCathedral && rewards.cathedralFloorCleared < CATHEDRAL_TOTAL_FLOORS
            ? `Climbing F${rewards.cathedralFloorCleared + 1}`
            : undefined;
        showLootBanner(
          `Cathedral F${rewards.cathedralFloorCleared} Cleared`,
          lootItems,
          [gearNote, climbNote].filter(Boolean).join(' · ') || undefined
        );
      } else if (rewards.minesSubFloorCleared) {
        const descendNote =
          autoDescendMines && rewards.minesSubFloorCleared < MINES_TOTAL_SUBFLOORS
            ? `Descending to Sub-${rewards.minesSubFloorCleared + 1}`
            : undefined;
        showLootBanner(
          `Mines Sub-${rewards.minesSubFloorCleared} Cleared`,
          lootItems,
          [gearNote, descendNote].filter(Boolean).join(' · ') || undefined
        );
      } else if (rewards.skyPagodaTierCleared) {
        const climbNote =
          autoClimbSkyPagoda && rewards.skyPagodaTierCleared < SKY_PAGODA_TOTAL_TIERS
            ? `Ascending to Tier ${rewards.skyPagodaTierCleared + 1}`
            : undefined;
        showLootBanner(
          `Sky Pagoda Tier ${rewards.skyPagodaTierCleared} Cleared`,
          lootItems,
          [gearNote, climbNote].filter(Boolean).join(' · ') || undefined
        );
      } else if (frostspireDifficulty) {
        const crestNote = rewards.frostspireCrests ? `+${rewards.frostspireCrests} Crest` : undefined;
        showLootBanner(
          `Frostspire (${frostspireDifficulty === 'hard' ? 'Hard' : 'Normal'}) Cleared`,
          lootItems,
          [crestNote, gearNote].filter(Boolean).join(' · ') || undefined
        );
      } else if (defeatedContinentId) {
        const allList = [...CONTINENTS, HIDDEN_CHAOS_CONTINENT];
        const c = allList.find((item) => item.id === defeatedContinentId);
        showLootBanner(
          c ? `Reclaimed ${c.name}!` : 'Continent Reclaimed!',
          lootItems,
          defeatedContinentId === 'water'
            ? 'Clear both Faction HQs to permanently end raids!'
            : gearNote
        );
      } else if (encounterLabel) {
        const permLabel =
          predictedPermHq && clearedOutpostId
            ? `${trialStageName ?? 'Faction HQ'} Permanently Liberated!`
            : encounterLabel;
        showLootBanner(
          permLabel,
          lootItems,
          recaptureTroops > 0
            ? `-${recaptureTroops} Reserve Troops${gearNote ? ` · ${gearNote}` : ''}`
            : gearNote
        );
      } else if (rewards.stageClearedId) {
        const clearedStage = STAGES.find((s) => s.id === rewards.stageClearedId);
        const nextStage = STAGES.find((s) => s.id === rewards.stageClearedId! + 1);
        const canLevelAdvance = Boolean(nextStage);
        const autoAdvancing = (state.autoAdvance ?? true) && canLevelAdvance;
        if (autoAdvancing && clearedStage && nextStage) {
          if (clearedStage.liberateOnClearId) {
            showLootBanner(
              `Liberated ${clearedStage.name}!`,
              lootItems,
              `Next: ${nextStage.chapterTitle} · ${nextStage.name}`
            );
          } else if (nextStage.chapterTitle !== clearedStage.chapterTitle) {
            showLootBanner(
              `Cleared ${clearedStage.chapterTitle}!`,
              lootItems,
              `Next: ${nextStage.chapterTitle} · ${nextStage.name}`
            );
          }
        }
      } else if (rewards.wood || rewards.stone || rewards.spiritDew) {
        showLootBanner(`Cleared ${trialStageName ?? 'Trial'}`, lootItems, gearNote);
      }

      const clearedStoryStageObj = rewards.stageClearedId
        ? STAGES.find((s) => s.id === rewards.stageClearedId)
        : undefined;
      if (
        liberatedNodeId === 'valenport_prologue' ||
        rewards.stageClearedId === 17 ||
        clearedStoryStageObj?.liberateOnClearId === 'valenport_prologue'
      ) {
        triggerStoryBeat('prologue_5_port_post');
      }
      if (liberatedNodeId === 'smugglers_cove') {
        triggerStoryBeat('act1_smugglers_cove');
      }
      if (
        liberatedNodeId === 'shellcove' ||
        clearedStoryStageObj?.liberateOnClearId === 'shellcove'
      ) {
        triggerStoryBeat('act1_coral_shrine');
      }
      if (
        liberatedNodeId === 'reef_trade_city' ||
        clearedStoryStageObj?.liberateOnClearId === 'reef_trade_city'
      ) {
        triggerStoryBeat('act1_i5_reef_post');
      }
      if (
        liberatedNodeId === 'reedford' ||
        clearedStoryStageObj?.liberateOnClearId === 'reedford' ||
        rewards.cathedralFloorCleared === 1
      ) {
        triggerStoryBeat('act1_cathedral');
      }
      if (
        frostspireDifficulty === 'normal' ||
        liberatedNodeId === 'frostcrown_spire' ||
        liberatedNodeId === 'megacamp_eclipse'
      ) {
        triggerStoryBeat('act1_frostcrown_post');
      }
      if (
        liberatedNodeId === 'megacamp_redhand' ||
        liberatedNodeId === 'lumenbrook' ||
        clearedStoryStageObj?.liberateOnClearId === 'lumenbrook'
      ) {
        triggerStoryBeat('act1_redhand_fortress');
      }
      if (defeatedOrderNodeId === 'harb_malakor' && !hasTerravoraUnlocked(state)) {
        triggerStoryBeat('act1_malakor_escape');
      }
      if (
        liberatedNodeId === 'solstice_harbor' ||
        clearedStoryStageObj?.liberateOnClearId === 'solstice_harbor'
      ) {
        triggerStoryBeat('act1_i13_pyra_post');
      }
      if (defeatedContinentId === 'water') {
        triggerStoryBeat('act1_thalassa_post');
        triggerStoryBeat('act1_epilogue_valenport');
      }
      if (
        liberatedNodeId === 'ironroot_bastion' ||
        clearedStoryStageObj?.liberateOnClearId === 'ironroot_bastion'
      ) {
        triggerStoryBeat('act2_ii15_marshal_post');
      }
      if (
        defeatedContinentId === 'earth' ||
        clearedStoryStageObj?.liberateOnClearId === 'earth_harbinger'
      ) {
        triggerStoryBeat('act2_ii25_epilogue');
        triggerStoryBeat('act2_abyssal_maw_erratic');
      }
      if (
        liberatedNodeId === 'cloudspire_citadel' ||
        trialLiberateOnClearId === 'cloudspire_citadel' ||
        clearedStoryStageObj?.liberateOnClearId === 'cloudspire_citadel'
      ) {
        triggerStoryBeat('act3_cloudspire_post');
      }
      if (
        defeatedContinentId === 'air' ||
        clearedStoryStageObj?.liberateOnClearId === 'air_harbinger'
      ) {
        triggerStoryBeat('act3_ch4_zephyria_post');
        triggerStoryBeat('act3_nyxor_tear_epilogue');
      }
      if (isAbyssalAscent) {
        triggerStoryBeat('act2_nyxor_banished');
      }
    },
    [
      applyExpAndRewards,
      showLootBanner,
      showToast,
      triggerStoryBeat,
      state,
      trialStage?.continentId,
      trialStage?.isContinentBoss,
      trialStage?.contractId,
      trialStage?.outpostId,
      trialStage?.suppressFaction,
      trialStage?.liberateNodeId,
      trialStage?.liberateOnClearId,
      trialStage?.threatTownId,
      trialStage?.threatRecaptureTroops,
      trialStage?.mercenaryId,
      trialStage?.orderNodeId,
      trialStage?.isAbyssalAscent,
      trialStage?.abyssalSurgeTier,
      trialStage?.encounterLabel,
      trialStage?.name,
      trialStage?.dungeonDifficulty,
    ]
  );

  const handleKillCount = useCallback(() => {
    setState((prev) => ({
      ...prev,
      ...addDailyProgress(prev, { kills: 1 }),
      statsTracker: { ...prev.statsTracker, kills: prev.statsTracker.kills + 1 },
    }));
  }, []);

  const handleEnhanceSlot = (slot: EquipSlot) => {
    const maxSlotLv = getMaxSlotLevel(state);
    const slotLv = state.slotLevels?.[slot] ?? 1;
    if (slotLv >= maxSlotLv) {
      const continentCap = hasTerravoraUnlocked(state) ? 75 : 30;
      showToast(
        maxSlotLv < continentCap
          ? `Slot at Max (+${maxSlotLv} · Capped at Hero Lv.${state.level})`
          : `Slot at Max (+${maxSlotLv})`
      );
      return;
    }
    const cost = getSlotUpgradeCost(slotLv);
    if (!canAffordGearUpgrade(cost, state.materials, state.gold)) {
      if (cost.astralOre > state.materials.astralOre) {
        showToast('Need Astral Ore');
      } else if (cost.refinedOre > state.materials.refinedOre) {
        showToast(`Need ${cost.refinedOre} Refined Ore for +${slotLv + 1}`);
      } else if (cost.ore > state.materials.ore) {
        showToast(`Need ${cost.ore} Ore`);
      } else {
        showToast(`Need ${cost.gold}G`);
      }
      return;
    }

    sound.playUpgrade();
    setState((prev) => {
      const cap = getMaxSlotLevel(prev);
      const curLv = Math.min(cap, prev.slotLevels?.[slot] ?? 1);
      if (curLv >= cap) return prev;
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        materials: {
          ...prev.materials,
          ore: prev.materials.ore - cost.ore,
          refinedOre: prev.materials.refinedOre - cost.refinedOre,
          astralOre: prev.materials.astralOre - cost.astralOre,
        },
        slotLevels: {
          ...prev.slotLevels,
          [slot]: curLv + 1,
        },
        ...addDailyProgress(prev, { enhances: 1 }),
        statsTracker: { ...prev.statsTracker, enhances: prev.statsTracker.enhances + 1 },
      };
    });
    const slotLabel = slot.charAt(0).toUpperCase() + slot.slice(1);
    showToast(`${slotLabel} +${slotLv + 1}`);
  };

  // Quick Upgrade Gear: upgrades strictly the lowest-level slots until equalized,
  // then proceeds level-by-level until Ore / Refined Ore / Astral Ore / Gold runs out.
  const handleQuickUpgradeGear = () => {
    const maxSlotLv = getMaxSlotLevel(state);
    const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
    const nextSlotLevels: Record<EquipSlot, number> = {
      weapon: Math.min(maxSlotLv, state.slotLevels?.weapon ?? 1),
      offhand: Math.min(maxSlotLv, state.slotLevels?.offhand ?? 1),
      helm: Math.min(maxSlotLv, state.slotLevels?.helm ?? 1),
      armor: Math.min(maxSlotLv, state.slotLevels?.armor ?? 1),
      boots: Math.min(maxSlotLv, state.slotLevels?.boots ?? 1),
    };
    const nextMaterials: MaterialBag = { ...state.materials };
    let nextGold = state.gold;
    let upgradedCount = 0;

    if (slots.every((s) => nextSlotLevels[s] >= maxSlotLv)) {
      const continentCap = hasTerravoraUnlocked(state) ? 75 : 30;
      showToast(
        maxSlotLv < continentCap
          ? `All Gear Slots at Max (+${maxSlotLv} · Capped at Hero Lv.${state.level})`
          : `All Gear Slots at Max (+${maxSlotLv})`
      );
      return;
    }

    while (upgradedCount < 500) {
      const minLv = Math.min(...slots.map((s) => nextSlotLevels[s]));
      if (minLv >= maxSlotLv) break;
      const targetSlot = slots.find((s) => nextSlotLevels[s] === minLv);
      if (!targetSlot) break;
      const cost = getSlotUpgradeCost(minLv);
      if (!canAffordGearUpgrade(cost, nextMaterials, nextGold)) break;

      nextGold -= cost.gold;
      nextMaterials.ore -= cost.ore;
      nextMaterials.refinedOre -= cost.refinedOre;
      nextMaterials.astralOre -= cost.astralOre;
      nextSlotLevels[targetSlot] = minLv + 1;
      upgradedCount += 1;
    }

    if (upgradedCount === 0) {
      const minLv = Math.min(...slots.map((s) => nextSlotLevels[s]));
      const need = getSlotUpgradeCost(minLv);
      if (need.astralOre > state.materials.astralOre) {
        showToast(`Need ${need.astralOre} Astral Ore for +${minLv + 1}`);
      } else if (need.refinedOre > state.materials.refinedOre) {
        showToast(`Need ${need.refinedOre} Refined Ore for +${minLv + 1}`);
      } else if (need.ore > state.materials.ore) {
        showToast(`Need ${need.ore} Ore for +${minLv + 1}`);
      } else {
        showToast(`Need ${need.gold}G for +${minLv + 1}`);
      }
      return;
    }

    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: nextGold,
      materials: nextMaterials,
      slotLevels: nextSlotLevels,
      statsTracker: {
        ...prev.statsTracker,
        enhances: prev.statsTracker.enhances + upgradedCount,
      },
    }));

    const minAfter = Math.min(...slots.map((s) => nextSlotLevels[s]));
    const maxAfter = Math.max(...slots.map((s) => nextSlotLevels[s]));
    const rangeLabel = minAfter === maxAfter ? `All +${minAfter}` : `+${minAfter}~+${maxAfter}`;
    showToast(`Quick Forge: +${upgradedCount} lv (${rangeLabel})`);
  };

  const handleUnequipSlot = (slot: EquipSlot) => {
    const current = state.equipped[slot];
    if (!current) return;
    sound.playClick();
    setState((prev) => {
      const eq = prev.equipped[slot];
      if (!eq) return prev;
      return {
        ...prev,
        equipped: { ...prev.equipped, [slot]: null },
        inventory: [eq, ...prev.inventory].slice(0, 40),
      };
    });
    showToast(`Unequipped ${current.name}`);
  };

  const handleEquipItem = (item: GearItem) => {
    if (!canEquipGear(item, state.heroClass)) {
      showToast(
        item.classVariant === 'swordsman'
          ? 'Locked: Swordsman gear only'
          : 'Locked: Mage gear only'
      );
      return;
    }
    sound.playClick();
    setState((prev) => {
      const oldItem = prev.equipped[item.slot];
      const nextInventory = prev.inventory.filter((g) => g.uid !== item.uid);
      const nextGemBag: Record<string, number> = { ...(prev.gemBag ?? {}) };
      let nextItem = item;

      if (item.slot === 'weapon' && oldItem?.gems?.length) {
        const carried = oldItem.gems
          .map((g) => normalizeGemToken(g))
          .filter((g): g is string => Boolean(g));
        const newCap = getWeaponGemSocketCount(nextItem.rarity);
        const existing = (nextItem.gems ?? [])
          .map((g) => normalizeGemToken(g))
          .filter((g): g is string => Boolean(g));
        if (carried.length > 0 && existing.length === 0 && newCap > 0) {
          nextItem = { ...nextItem, gems: carried.slice(0, newCap) };
          carried.slice(newCap).forEach((gid) => {
            nextGemBag[gid] = (nextGemBag[gid] ?? 0) + 1;
          });
        } else if (carried.length > 0) {
          carried.forEach((gid) => {
            nextGemBag[gid] = (nextGemBag[gid] ?? 0) + 1;
          });
        }
        nextInventory.unshift({ ...oldItem, gems: undefined });
      } else if (oldItem) {
        nextInventory.unshift(oldItem);
      }

      return {
        ...prev,
        equipped: { ...prev.equipped, [item.slot]: nextItem },
        inventory: nextInventory.slice(0, 40),
        gemBag: nextGemBag,
      };
    });
    showToast(`Equipped ${item.name}`);
  };

  const handleAutoEquip = () => {
    const { nextState, changedCount } = autoEquipBestGear(state);
    if (changedCount === 0) {
      sound.playClick();
      showToast('Best compatible gear equipped');
      return;
    }
    sound.playUpgrade();
    setState(nextState);
    showToast(`Auto-equipped ${changedCount} upgrade${changedCount > 1 ? 's' : ''}!`);
  };

  const handleRerollSubstats = (slot: EquipSlot, lockedSubstatId?: GearSubstatId) => {
    const item = state.equipped[slot];
    if (!item || !LEGENDARY_PLUS_RARITIES.includes(item.rarity)) return;
    const useLock = Boolean(
      lockedSubstatId &&
        MYTHIC_PLUS_RARITIES.includes(item.rarity) &&
        item.substats?.some((s) => s.id === lockedSubstatId)
    );
    const goldCost = useLock ? SUBSTAT_LOCKED_REROLL_GOLD_COST : SUBSTAT_REROLL_GOLD_COST;

    if ((state.rerollTokens ?? 0) < SUBSTAT_REROLL_TOKEN_COST) {
      showToast(`Need ${SUBSTAT_REROLL_TOKEN_COST} Reroll Crystal`);
      return;
    }
    if (useLock && (state.lockTokens ?? 0) < SUBSTAT_LOCK_TOKEN_COST) {
      showToast(`Need ${SUBSTAT_LOCK_TOKEN_COST} Aether Lockstone`);
      return;
    }
    if (state.gold < goldCost) {
      showToast(`Need ${goldCost}G`);
      return;
    }
    sound.playUpgrade();
    let hitPity = false;
    setState((prev) => {
      const cur = prev.equipped[slot];
      if (!cur) return prev;
      const isMythic = MYTHIC_PLUS_RARITIES.includes(cur.rarity);
      const nextPity = isMythic ? (cur.rerollPityCount ?? 0) + 1 : 0;
      const guaranteedTop = isMythic && nextPity >= 6;
      if (guaranteedTop) hitPity = true;
      const rolled = rerollGearSubstats(cur, useLock ? lockedSubstatId : undefined);
      const boostedSubstats =
        guaranteedTop && rolled.substats && rolled.substats.length > 0
          ? rolled.substats.map((st, idx) =>
              idx === 0 ? { ...st, value: Math.max(st.value + 3, Math.round(st.value * 1.35)) } : st
            )
          : rolled.substats;
      return {
        ...prev,
        gold: prev.gold - goldCost,
        rerollTokens: Math.max(0, (prev.rerollTokens ?? 0) - SUBSTAT_REROLL_TOKEN_COST),
        lockTokens: useLock
          ? Math.max(0, (prev.lockTokens ?? 0) - SUBSTAT_LOCK_TOKEN_COST)
          : prev.lockTokens ?? 0,
        equipped: {
          ...prev.equipped,
          [slot]: {
            ...rolled,
            substats: boostedSubstats,
            rerollPityCount: guaranteedTop ? 0 : nextPity,
          },
        },
      };
    });
    showToast(
      hitPity
        ? `★ PITY PERFECTION! Top-tier substat rolled on ${item.name}!`
        : useLock
        ? `Locked & rerolled ${item.name} substats!`
        : `Rerolled ${item.name} substats!`
    );
  };

  const handleAutoRerollSubstats = (
    slot: EquipSlot,
    targetSubstatId: GearSubstatId,
    lockedSubstatId?: GearSubstatId
  ) => {
    const item = state.equipped[slot];
    if (!item || !LEGENDARY_PLUS_RARITIES.includes(item.rarity)) return;
    const useLock = Boolean(
      lockedSubstatId &&
        MYTHIC_PLUS_RARITIES.includes(item.rarity) &&
        item.substats?.some((s) => s.id === lockedSubstatId)
    );
    const goldCost = useLock ? SUBSTAT_LOCKED_REROLL_GOLD_COST : SUBSTAT_REROLL_GOLD_COST;

    if ((state.rerollTokens ?? 0) < SUBSTAT_REROLL_TOKEN_COST) {
      showToast(`Need ${SUBSTAT_REROLL_TOKEN_COST} Reroll Crystal`);
      return;
    }
    if (useLock && (state.lockTokens ?? 0) < SUBSTAT_LOCK_TOKEN_COST) {
      showToast(`Need ${SUBSTAT_LOCK_TOKEN_COST} Aether Lockstone`);
      return;
    }
    if (state.gold < goldCost) {
      showToast(`Need ${goldCost}G`);
      return;
    }

    let cur = item;
    let remGold = state.gold;
    let remTokens = state.rerollTokens ?? 0;
    let remLocks = state.lockTokens ?? 0;
    let rolls = 0;
    let hitTarget = false;
    const isMythic = MYTHIC_PLUS_RARITIES.includes(cur.rarity);
    let nextPity = isMythic ? cur.rerollPityCount ?? 0 : 0;

    while (rolls < 10) {
      if (remTokens < SUBSTAT_REROLL_TOKEN_COST || remGold < goldCost) break;
      if (useLock && remLocks < SUBSTAT_LOCK_TOKEN_COST) break;
      rolls += 1;
      remGold -= goldCost;
      remTokens -= SUBSTAT_REROLL_TOKEN_COST;
      if (useLock) remLocks -= SUBSTAT_LOCK_TOKEN_COST;
      nextPity = isMythic ? nextPity + 1 : 0;
      const guaranteedTop = isMythic && nextPity >= 6;
      const rolled = rerollGearSubstats(cur, useLock ? lockedSubstatId : undefined);
      const boostedSubstats =
        guaranteedTop && rolled.substats && rolled.substats.length > 0
          ? rolled.substats.map((st, idx) =>
              idx === 0 ? { ...st, value: Math.max(st.value + 3, Math.round(st.value * 1.35)) } : st
            )
          : rolled.substats;
      cur = {
        ...rolled,
        substats: boostedSubstats,
        rerollPityCount: guaranteedTop ? 0 : nextPity,
      };
      if (guaranteedTop) nextPity = 0;
      if (cur.substats?.some((s) => s.id === targetSubstatId)) {
        hitTarget = true;
        break;
      }
    }

    if (rolls === 0) return;
    sound.playUpgrade();
    const targetLabel = SUBSTAT_POOL.find((s) => s.id === targetSubstatId)?.label ?? targetSubstatId;
    setState((prev) => ({
      ...prev,
      gold: remGold,
      rerollTokens: Math.max(0, remTokens),
      lockTokens: Math.max(0, remLocks),
      equipped: {
        ...prev.equipped,
        [slot]: cur,
      },
    }));
    showToast(
      hitTarget
        ? `Hit ${targetLabel} in ${rolls} roll${rolls > 1 ? 's' : ''}!`
        : `Rolled ${rolls}× (no ${targetLabel} yet)`
    );
  };

  const handleSavePreset = (slotIndex: number) => {
    if (slotIndex < 0 || slotIndex > 2) return;
    sound.playUpgrade();
    setState((prev) => {
      const next = [...(prev.loadoutPresets ?? [null, null, null])];
      const presetNames = ['Wave Farm', 'Boss Burst', 'Deep Mines'];
      next[slotIndex] = {
        slotIndex,
        name: presetNames[slotIndex] ?? HERO_CLASSES[prev.heroClass].name,
        heroClass: prev.heroClass,
        equippedSkills: [...prev.equippedSkills],
        equippedUltimate: prev.equippedUltimate,
        equippedGearUids: Object.fromEntries(
          (Object.entries(prev.equipped) as Array<[EquipSlot, GearItem | null]>).map(
            ([slot, item]) => [slot, item?.uid]
          )
        ),
        activeFamiliarId: prev.activeFamiliarId,
        equippedRelics: prev.equippedRelics ? [...prev.equippedRelics] : undefined,
        troopFormation: prev.troopFormation ? { ...prev.troopFormation } : undefined,
        savedAt: Date.now(),
      };
      return { ...prev, loadoutPresets: next };
    });
    showToast(`Saved Loadout Preset ${slotIndex + 1} (Skills · Relics · Familiar · Formation)`);
  };

  const handleLoadPreset = (slotIndex: number) => {
    const preset = state.loadoutPresets?.[slotIndex];
    if (!preset) return;
    sound.playUpgrade();
    setState((prev) => {
      const p = prev.loadoutPresets?.[slotIndex];
      if (!p) return prev;
      const cls = prev.starterClassChosen !== false ? prev.heroClass : p.heroClass;
      const defaults = getDefaultSkillsForClass(cls);
      const validPresetSkills = p.equippedSkills.filter((id) =>
        prev.unlockedSkills.includes(id) &&
        SKILLS.some(
          (s) =>
            s.id === id &&
            s.classType === cls &&
            (!s.ascensionId || s.ascensionId === prev.ascendedClass) &&
            (!s.requiresAct2 || hasTerravoraUnlocked(prev)) &&
            s.origin === 'Light' &&
            !s.isUltimate
        )
      );
      const pool: GearItem[] = [];
      (Object.keys(prev.equipped) as EquipSlot[]).forEach((slot) => {
        const g = prev.equipped[slot];
        if (g) pool.push(g);
      });
      pool.push(...prev.inventory);

      const usedUids = new Set<string>();
      const nextEquipped: Record<EquipSlot, GearItem | null> = {
        weapon: null,
        offhand: null,
        helm: null,
        armor: null,
        boots: null,
      };
      (Object.keys(nextEquipped) as EquipSlot[]).forEach((slot) => {
        const targetUid = p.equippedGearUids?.[slot];
        if (!targetUid) return;
        const match = pool.find(
          (g) => g.uid === targetUid && g.slot === slot && canEquipGear(g, cls) && !usedUids.has(g.uid)
        );
        if (match) {
          nextEquipped[slot] = match;
          usedUids.add(match.uid);
        }
      });
      const nextInventory = pool.filter((g) => !usedUids.has(g.uid)).slice(0, 40);
      const prevUltValid = SKILLS.some(
        (s) =>
          s.id === prev.equippedUltimate &&
          s.isUltimate &&
          canHeroUseSkill(
            s,
            cls,
            prev.ascendedClass,
            prev.act3AscendedClass,
            hasTerravoraUnlocked(prev),
            hasAetherisUnlocked(prev)
          ) &&
          prev.unlockedSkills.includes(s.id)
      );

      return {
        ...prev,
        heroClass: cls,
        prayerFocusClass: cls,
        equippedSkills:
          validPresetSkills.length > 0 ? validPresetSkills.slice(0, 3) : defaults.equippedSkills,
        equippedUltimate: prevUltValid ? prev.equippedUltimate : defaults.equippedUltimate,
        equipped: nextEquipped,
        inventory: nextInventory,
        activeFamiliarId:
          p.activeFamiliarId !== undefined ? p.activeFamiliarId : prev.activeFamiliarId,
        equippedRelics: p.equippedRelics ? [...p.equippedRelics] : prev.equippedRelics,
        troopFormation: p.troopFormation ? { ...p.troopFormation } : prev.troopFormation,
      };
    });
    showToast(`Loaded Preset ${slotIndex + 1}: ${preset.name || HERO_CLASSES[preset.heroClass].name}`);
  };

  const openWeaponGemsModal = () => {
    sound.playClick();
    setDrawer('none');
    setActiveTab('character');
    setEquipmentInitialSubTab('gems');
    setSelectedSlot('weapon');
  };

  const handleSocketWeaponGem = (socketIndex: number, gemToken: string | null) => {
    if (!isGemsSystemUnlocked(state)) {
      showToast('Weapon Gems unlock at Sunforge Core (Terravora Ch.4 · Lv.50).');
      return;
    }
    const weapon = state.equipped.weapon;
    if (!weapon) {
      showToast('Equip a weapon first.');
      return;
    }
    const maxSockets = getWeaponGemSocketCount(weapon.rarity);
    if (maxSockets <= 0) {
      showToast('Gems require a Legendary+ weapon (Leg/Myth: 1 · Anc/Div: 2 · Immortal: 3).');
      return;
    }
    if (socketIndex < 0 || socketIndex >= maxSockets) return;

    const currentGems = Array.from({ length: maxSockets }, (_, i) =>
      normalizeGemToken(weapon.gems?.[i]) ?? ''
    );
    const prevToken = normalizeGemToken(currentGems[socketIndex]);

    if (gemToken === null) {
      if (!prevToken) return;
      sound.playClick();
      const prevParsed = parseGemToken(prevToken);
      const prevDef = prevParsed ? EARTH_BORN_GEMS.find((g) => g.id === prevParsed.id) : null;
      const prevRoman =
        prevParsed && prevParsed.level > 0 ? ` +${formatGemRoman(prevParsed.level)}` : '';
      setState((prev) => {
        const curWpn = prev.equipped.weapon;
        if (!curWpn) return prev;
        const nextArr = Array.from({ length: maxSockets }, (_, i) =>
          normalizeGemToken(curWpn.gems?.[i]) ?? ''
        );
        const removed = normalizeGemToken(nextArr[socketIndex]);
        nextArr[socketIndex] = '';
        const nextBag = { ...(prev.gemBag ?? {}) };
        if (removed) nextBag[removed] = (nextBag[removed] ?? 0) + 1;
        return {
          ...prev,
          gemBag: nextBag,
          equipped: {
            ...prev.equipped,
            weapon: { ...curWpn, gems: nextArr, gemSocketsUnlocked: maxSockets },
          },
        };
      });
      showToast(`Returned ${prevDef?.name ?? 'Gem'}${prevRoman} to Gem Bag.`);
      return;
    }

    const parsedTarget = parseGemToken(gemToken);
    if (!parsedTarget) return;
    if (prevToken === parsedTarget.token) return;
    const gemDef = EARTH_BORN_GEMS.find((g) => g.id === parsedTarget.id);
    if (!gemDef) return;
    const ownedInBag = state.gemBag?.[parsedTarget.token] ?? 0;
    const useBag = ownedInBag > 0;

    if (!useBag && (parsedTarget.level > 0 || (Number(state.materials[gemDef.materialKey]) || 0) < gemDef.cost)) {
      showToast(
        parsedTarget.level > 0
          ? 'No matching enhanced gem in Gem Bag.'
          : `Need ${gemDef.cost}× ${gemDef.materialLabel}.`
      );
      return;
    }

    sound.playUpgrade();
    setState((prev) => {
      const curWpn = prev.equipped.weapon;
      if (!curWpn) return prev;
      const nextBag = { ...(prev.gemBag ?? {}) };
      const nextMaterials = { ...prev.materials };
      if ((nextBag[parsedTarget.token] ?? 0) > 0) {
        nextBag[parsedTarget.token] = Math.max(0, (nextBag[parsedTarget.token] ?? 0) - 1);
      } else {
        nextMaterials[gemDef.materialKey] = Math.max(
          0,
          (Number(nextMaterials[gemDef.materialKey]) || 0) - gemDef.cost
        );
      }
      const nextArr = Array.from({ length: maxSockets }, (_, i) =>
        normalizeGemToken(curWpn.gems?.[i]) ?? ''
      );
      const replaced = normalizeGemToken(nextArr[socketIndex]);
      if (replaced) nextBag[replaced] = (nextBag[replaced] ?? 0) + 1;
      nextArr[socketIndex] = parsedTarget.token;

      return {
        ...prev,
        materials: nextMaterials,
        gemBag: nextBag,
        equipped: {
          ...prev.equipped,
          weapon: { ...curWpn, gems: nextArr, gemSocketsUnlocked: maxSockets },
        },
      };
    });
    const roman = parsedTarget.level > 0 ? ` +${formatGemRoman(parsedTarget.level)}` : '';
    showToast(`Socketed ${gemDef.name}${roman} into Socket ${socketIndex + 1}!`);
  };

  const handleEnhanceWeaponGem = (target: GemEnhanceTarget): GemEnhanceResult => {
    if (!isGemsSystemUnlocked(state)) {
      const msg = 'Weapon Gems unlock at Sunforge Core (Terravora Ch.4).';
      showToast(msg);
      return { ok: false, success: false, message: msg };
    }

    let currentParsed: ReturnType<typeof parseGemToken> = null;
    if (target.kind === 'socket') {
      const weapon = state.equipped.weapon;
      const maxSockets = weapon ? getWeaponGemSocketCount(weapon.rarity) : 0;
      if (!weapon || target.socketIndex < 0 || target.socketIndex >= maxSockets) {
        return { ok: false, success: false, message: 'No weapon gem in selected socket.' };
      }
      currentParsed = parseGemToken(weapon.gems?.[target.socketIndex]);
    } else {
      const parsed = parseGemToken(target.token);
      if (!parsed || (state.gemBag?.[parsed.token] ?? 0) <= 0) {
        return { ok: false, success: false, message: 'Gem not found in Gem Bag.' };
      }
      currentParsed = parsed;
    }

    if (!currentParsed) {
      return { ok: false, success: false, message: 'Select a gem to enhance.' };
    }

    const gemDef = EARTH_BORN_GEMS.find((g) => g.id === currentParsed!.id);
    const info = getGemEnhanceInfo(currentParsed.level);
    if (!info.canEnhance || !info.nextStep) {
      const msg = `${gemDef?.name ?? 'Gem'} has reached Maximum Resonance (+${info.currentRoman}).`;
      showToast(msg);
      return { ok: false, success: false, message: msg };
    }

    const prismStock = state.materials.abyssalPrism ?? 0;
    if (prismStock < info.nextStep.costPrisms) {
      const msg = `Need ${info.nextStep.costPrisms} Abyssal Prisms from the Erratic Umbral Maelstrom.`;
      showToast(msg);
      return { ok: false, success: false, message: msg };
    }

    const succeeded = Math.random() * 100 < info.nextStep.successChancePct;
    const nextLevel = succeeded ? currentParsed.level + 1 : Math.max(0, currentParsed.level - 1);
    const nextToken = formatGemToken(currentParsed.id, nextLevel);

    if (succeeded) {
      sound.playUpgrade();
    } else {
      sound.playClick();
    }

    setState((prev) => {
      const curPrisms = prev.materials.abyssalPrism ?? 0;
      if (curPrisms < info.nextStep!.costPrisms) return prev;
      const nextMaterials = {
        ...prev.materials,
        abyssalPrism: curPrisms - info.nextStep!.costPrisms,
      };
      if (target.kind === 'socket') {
        const curWpn = prev.equipped.weapon;
        if (!curWpn) return prev;
        const maxSockets = getWeaponGemSocketCount(curWpn.rarity);
        const nextArr = Array.from({ length: maxSockets }, (_, i) =>
          normalizeGemToken(curWpn.gems?.[i]) ?? ''
        );
        if (normalizeGemToken(nextArr[target.socketIndex]) !== currentParsed!.token) return prev;
        nextArr[target.socketIndex] = nextToken;
        return {
          ...prev,
          materials: nextMaterials,
          equipped: {
            ...prev.equipped,
            weapon: { ...curWpn, gems: nextArr, gemSocketsUnlocked: maxSockets },
          },
        };
      } else {
        const nextBag = { ...(prev.gemBag ?? {}) };
        if ((nextBag[currentParsed!.token] ?? 0) <= 0) return prev;
        nextBag[currentParsed!.token] = Math.max(0, (nextBag[currentParsed!.token] ?? 0) - 1);
        nextBag[nextToken] = (nextBag[nextToken] ?? 0) + 1;
        return {
          ...prev,
          materials: nextMaterials,
          gemBag: nextBag,
        };
      }
    });

    const nextTierLabel = nextLevel > 0 ? `+${formatGemRoman(nextLevel)}` : '+0';
    const message = succeeded
      ? `Success! Enhanced ${gemDef?.name ?? 'Gem'} to ${nextTierLabel}!`
      : currentParsed.level > 0
      ? `Enhancement Failed! ${gemDef?.name ?? 'Gem'} dropped to ${nextTierLabel}.`
      : `Enhancement Failed! ${gemDef?.name ?? 'Gem'} remained at +0.`;
    showToast(message);
    return { ok: true, success: succeeded, message, resultingToken: nextToken };
  };

  const handleToggleGearLock = (uid: string) => {
    sound.playClick();
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((g) => (g.uid === uid ? { ...g, locked: !g.locked } : g)),
    }));
  };

  const handleUpdateBagRules = (patch: {
    autoSalvageRule?: AutoSalvageRule;
    autoSalvageOffClass?: boolean;
    autoLockRarity?: 'off' | 'legendary' | 'mythic';
  }) => {
    sound.playClick();
    setState((prev) => ({
      ...prev,
      ...patch,
    }));
  };

  const handleSellItem = (uid: string) => {
    const existing = state.inventory.find((g) => g.uid === uid);
    if (!existing) return;
    if (existing.locked) {
      showToast('Locked gear cannot be sold');
      return;
    }
    sound.playClick();
    setState((prev) => {
      const target = prev.inventory.find((g) => g.uid === uid);
      if (!target || target.locked) return prev;
      const rar = RARITY_CONFIG[target.rarity];
      const nextBag = { ...(prev.gemBag ?? {}) };
      target.gems?.forEach((raw) => {
        const g = normalizeGemToken(raw);
        if (g) nextBag[g] = (nextBag[g] ?? 0) + 1;
      });
      return {
        ...prev,
        gold: prev.gold + rar.sellGold,
        gemBag: nextBag,
        inventory: prev.inventory.filter((g) => g.uid !== uid),
      };
    });
  };

  const handleSellAllLower = () => {
    let count = 0;
    let totalGold = 0;
    setState((prev) => {
      const kept: GearItem[] = [];
      const nextBag = { ...(prev.gemBag ?? {}) };
      prev.inventory.forEach((item) => {
        if (item.locked) {
          kept.push(item);
          return;
        }
        const eq = prev.equipped[item.slot];
        const isOffClass = !canEquipGear(item, prev.heroClass);
        const isLower =
          eq !== null && RARITY_ORDER.indexOf(item.rarity) < RARITY_ORDER.indexOf(eq.rarity);
        if (isOffClass || isLower || (eq !== null && item.rarity === 'common')) {
          count += 1;
          totalGold += RARITY_CONFIG[item.rarity].sellGold;
          item.gems?.forEach((raw) => {
            const g = normalizeGemToken(raw);
            if (g) nextBag[g] = (nextBag[g] ?? 0) + 1;
          });
        } else {
          kept.push(item);
        }
      });
      if (count === 0) return prev;
      sound.playUpgrade();
      return {
        ...prev,
        gold: prev.gold + totalGold,
        gemBag: nextBag,
        inventory: kept,
      };
    });
    return { count, gold: totalGold };
  };

  const handleSalvageItem = (uid: string) => {
    const existing = state.inventory.find((g) => g.uid === uid);
    if (!existing) return;
    if (existing.locked) {
      showToast('Locked gear cannot be salvaged');
      return;
    }
    sound.playClick();
    setState((prev) => {
      const target = prev.inventory.find((g) => g.uid === uid);
      if (!target || target.locked) return prev;
      const rar = RARITY_CONFIG[target.rarity];
      const nextBag = { ...(prev.gemBag ?? {}) };
      target.gems?.forEach((raw) => {
        const g = normalizeGemToken(raw);
        if (g) nextBag[g] = (nextBag[g] ?? 0) + 1;
      });
      return {
        ...prev,
        starShards: prev.starShards + rar.salvageShards,
        gemBag: nextBag,
        materials: {
          ...prev.materials,
          ore: prev.materials.ore + rar.salvageOre,
          refinedOre: prev.materials.refinedOre + rar.salvageRefinedOre,
        },
        inventory: prev.inventory.filter((g) => g.uid !== uid),
      };
    });
  };

  const handleSalvageAllLower = () => {
    let count = 0;
    let totalOre = 0;
    let totalRefinedOre = 0;
    let totalShards = 0;
    setState((prev) => {
      const kept: GearItem[] = [];
      const nextBag = { ...(prev.gemBag ?? {}) };
      prev.inventory.forEach((item) => {
        if (item.locked) {
          kept.push(item);
          return;
        }
        const eq = prev.equipped[item.slot];
        const isOffClass = !canEquipGear(item, prev.heroClass);
        const isLower =
          eq !== null && RARITY_ORDER.indexOf(item.rarity) < RARITY_ORDER.indexOf(eq.rarity);
        if (isOffClass || isLower || (eq !== null && item.rarity === 'common')) {
          count += 1;
          const rar = RARITY_CONFIG[item.rarity];
          totalOre += rar.salvageOre;
          totalRefinedOre += rar.salvageRefinedOre;
          totalShards += rar.salvageShards;
          item.gems?.forEach((raw) => {
            const g = normalizeGemToken(raw);
            if (g) nextBag[g] = (nextBag[g] ?? 0) + 1;
          });
        } else {
          kept.push(item);
        }
      });
      if (count === 0) return prev;
      sound.playUpgrade();
      return {
        ...prev,
        starShards: prev.starShards + totalShards,
        gemBag: nextBag,
        materials: {
          ...prev.materials,
          ore: prev.materials.ore + totalOre,
          refinedOre: prev.materials.refinedOre + totalRefinedOre,
        },
        inventory: kept,
      };
    });
    return { count, ore: totalOre, refinedOre: totalRefinedOre, shards: totalShards };
  };

  const handleSmeltRefinedOre = () => {
    if (state.materials.ore < 8 || state.gold < 90) {
      showToast('Need 8 Ore & 90G');
      return;
    }
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: prev.gold - 90,
      materials: {
        ...prev.materials,
        ore: prev.materials.ore - 8,
        refinedOre: prev.materials.refinedOre + 1,
      },
    }));
    showToast('Smelted +1 Refined Ore');
  };

  const handleBuyOre = () => {
    if (state.gold < 120) {
      showToast('Need 120G');
      return;
    }
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: prev.gold - 120,
      materials: {
        ...prev.materials,
        ore: prev.materials.ore + 2,
      },
    }));
    showToast('Bought +2 Ore');
  };

  const handleSelectStarterClass = (
    cls: HeroClassId,
    gender: HeroGender,
    heroNameInput: string
  ) => {
    sound.playUpgrade();
    const cleanedName =
      heroNameInput.trim().slice(0, 16) || (gender === 'girl' ? 'Aria' : 'Aiden');
    const fresh = createInitialState(cls, gender);
    setState((prev) => {
      const preservedSeen = Array.from(
        new Set([
          ...(fresh.seenStoryBeats ?? []),
          ...(prev.seenStoryBeats ?? []).filter((id) => id === 'prologue_0_genesis'),
        ])
      );
      return {
        ...fresh,
        heroName: cleanedName,
        heroGender: gender,
        starterClassChosen: true,
        seenStoryBeats: preservedSeen,
      };
    });
    setDrawer('none');
    setTrialStage(null);
    setActiveTab('portal');
    showToast(
      `Welcome, ${cleanedName}! Calling: ${cls === 'swordsman' ? 'Swordsman' : 'Mage'}`
    );
  };

  const handleSwitchClass = (cls: HeroClassId) => {
    if (state.starterClassChosen !== false && cls !== state.heroClass) {
      showToast(`Your hero is bound to ${HERO_CLASSES[state.heroClass].name}.`);
      return;
    }
    sound.playUpgrade();
    setState((prev) => {
      const nextAsc =
        prev.ascendedClass && ACT2_ASCENSIONS[prev.ascendedClass]?.baseClass === cls
          ? prev.ascendedClass
          : null;
      const defaults = getDefaultSkillsForClass(cls);
      const ownedForClass = prev.unlockedSkills.filter((id) =>
        SKILLS.some(
          (s) =>
            s.id === id &&
            s.classType === cls &&
            (!s.ascensionId || s.ascensionId === nextAsc) &&
            s.origin === 'Light' &&
            !s.isUltimate
        )
      );
      const nextEquippedSkills =
        ownedForClass.length > 0 ? ownedForClass.slice(0, 3) : defaults.equippedSkills;

      const nextEquipped = { ...prev.equipped };
      const returned: GearItem[] = [];
      (Object.keys(nextEquipped) as EquipSlot[]).forEach((slot) => {
        const g = nextEquipped[slot];
        if (g && !canEquipGear(g, cls)) {
          returned.push(g);
          nextEquipped[slot] = null;
        }
      });

      return {
        ...prev,
        heroClass: cls,
        prayerFocusClass: cls,
        ascendedClass: nextAsc,
        equipped: nextEquipped,
        inventory: [...returned, ...prev.inventory].slice(0, 40),
        equippedSkills: nextEquippedSkills,
        equippedUltimate: defaults.equippedUltimate,
      };
    });
    setDrawer('none');
    showToast(`Class: ${cls === 'swordsman' ? 'Swordsman' : 'Mage'}`);
  };

  const handleSelectAscension = (ascId: Act2AscensionId | null) => {
    if (state.ascendedClass) {
      if (!ascId || state.ascendedClass !== ascId) {
        showToast('Ascension is permanently locked to your chosen sub-class.');
      }
      return;
    }
    if (!ascId) return;
    if (!hasTerravoraUnlocked(state)) {
      showToast('Terravora remains sealed beyond the storm-wall.');
      return;
    }
    const def = ACT2_ASCENSIONS[ascId];
    if (!def || def.baseClass !== state.heroClass) return;
    sound.playUpgrade();
    setState((prev) => {
      if (prev.ascendedClass) return prev;
      const classUlt = SKILLS.find(
        (s) =>
          s.origin === 'Light' &&
          s.classType === prev.heroClass &&
          s.ascensionId === ascId &&
          s.isUltimate
      );
      const act3StarterUlt = hasAetherisUnlocked(prev)
        ? getAct3StarterUltimate(prev.heroClass, ascId, def.act3NextId)
        : undefined;
      const nextUnlocked = Array.from(
        new Set([
          ...prev.unlockedSkills,
          ...(classUlt ? [classUlt.id] : []),
          ...(act3StarterUlt ? [act3StarterUlt.id] : []),
        ])
      );
      const nextLevels = { ...prev.skillLevels };
      const nextRarities = { ...prev.skillRarities };
      const nextStars = { ...prev.skillStars };
      if (classUlt) {
        if (!nextLevels[classUlt.id]) nextLevels[classUlt.id] = 1;
        if (!nextRarities[classUlt.id]) nextRarities[classUlt.id] = getDefaultSkillRarity(classUlt);
        if (nextStars[classUlt.id] === undefined) nextStars[classUlt.id] = 0;
      }
      if (act3StarterUlt) {
        if (!nextLevels[act3StarterUlt.id]) nextLevels[act3StarterUlt.id] = 1;
        if (!nextRarities[act3StarterUlt.id] || RARITY_ORDER.indexOf(nextRarities[act3StarterUlt.id]) < RARITY_ORDER.indexOf('epic')) {
          nextRarities[act3StarterUlt.id] = 'epic';
        }
        if (nextStars[act3StarterUlt.id] === undefined) nextStars[act3StarterUlt.id] = 0;
      }
      const ownedAscNormals = prev.unlockedSkills.filter((id) => {
        const sk = SKILLS.find((s) => s.id === id);
        return sk && sk.origin === 'Light' && sk.classType === prev.heroClass && sk.ascensionId === ascId && !sk.isUltimate;
      });
      const keptNonBranch = prev.equippedSkills.filter((id) => {
        const sk = SKILLS.find((s) => s.id === id);
        return sk && sk.classType === prev.heroClass && (!sk.ascensionId || sk.ascensionId === ascId);
      });
      const nextEquippedSkills = Array.from(
        new Set([...ownedAscNormals, ...keptNonBranch])
      ).slice(0, 3);
      return {
        ...prev,
        ascendedClass: ascId,
        act3AscendedClass: hasAetherisUnlocked(prev) ? def.act3NextId : prev.act3AscendedClass,
        unlockedSkills: nextUnlocked,
        equippedSkills: nextEquippedSkills,
        equippedUltimate: act3StarterUlt ? act3StarterUlt.id : classUlt ? classUlt.id : prev.equippedUltimate,
        skillLevels: nextLevels,
        skillRarities: nextRarities,
        skillStars: nextStars,
      };
    });
    setDrawer('none');
    showToast(`Ascended to ${def.name} (${def.role})! Other sub-class permanently locked & Class Ultimate unlocked!`);
  };

  // Skill upgrades consume Skill Essence + Gold
  const handleUpgradeSkill = (skillId: string) => {
    const sk = SKILLS.find((s) => s.id === skillId);
    if (!sk || sk.origin === 'Dark') return;
    if (!state.unlockedSkills.includes(skillId)) return;
    const maxSkillLv = getMaxSkillLevel(state);
    const lv = state.skillLevels[skillId] ?? 1;
    if (lv >= maxSkillLv) {
      showToast(`${sk.name} at Max (Lv.${maxSkillLv})`);
      return;
    }
    const essenceCost = getSkillUpgradeEssenceCost(lv);
    const goldCost = getSkillUpgradeGoldCost(lv);
    if (state.skillEssence < essenceCost || state.gold < goldCost) {
      showToast(
        state.skillEssence < essenceCost
          ? `Need ${essenceCost} Essence`
          : `Need ${goldCost}G`
      );
      return;
    }
    sound.playUpgrade();

    setState((prev) => ({
      ...prev,
      gold: prev.gold - goldCost,
      skillEssence: prev.skillEssence - essenceCost,
      skillLevels: {
        ...prev.skillLevels,
        [skillId]: Math.min(getMaxSkillLevel(prev), lv + 1),
      },
    }));
    showToast(`${sk.name} → Lv.${lv + 1}`);
  };

  // Quick Upgrade Skills: upgrades strictly the lowest-level unlocked skills for the active/focused class
  // until all are equal in level, then proceeds upward until Essence or Gold is exhausted.
  const handleQuickUpgradeSkills = (targetClass: HeroClassId = state.heroClass) => {
    const maxSkillLv = getMaxSkillLevel(state);
    const pool = SKILLS.filter(
      (s) =>
        s.origin === 'Light' &&
        s.classType === targetClass &&
        (!s.requiresAct2 || hasTerravoraUnlocked(state)) &&
        (!s.ascensionId ||
          (hasTerravoraUnlocked(state) &&
            targetClass === state.heroClass &&
            s.ascensionId === state.ascendedClass)) &&
        state.unlockedSkills.includes(s.id)
    );
    if (pool.length === 0) {
      showToast('No unlocked skills to upgrade');
      return;
    }

    const nextLevels: Record<string, number> = { ...state.skillLevels };
    let nextEssence = state.skillEssence;
    let nextGold = state.gold;
    let upgradedCount = 0;

    if (pool.every((sk) => (nextLevels[sk.id] ?? 1) >= maxSkillLv)) {
      showToast(`All skills at Max (Lv.${maxSkillLv})`);
      return;
    }

    while (upgradedCount < 500) {
      const minLv = Math.min(...pool.map((sk) => Math.min(maxSkillLv, nextLevels[sk.id] ?? 1)));
      if (minLv >= maxSkillLv) break;
      const targetSkill = pool.find((sk) => (nextLevels[sk.id] ?? 1) === minLv);
      if (!targetSkill) break;

      const essenceCost = getSkillUpgradeEssenceCost(minLv);
      const goldCost = getSkillUpgradeGoldCost(minLv);
      if (nextEssence < essenceCost || nextGold < goldCost) break;

      nextEssence -= essenceCost;
      nextGold -= goldCost;
      nextLevels[targetSkill.id] = minLv + 1;
      upgradedCount += 1;
    }

    if (upgradedCount === 0) {
      const minLv = Math.min(...pool.map((sk) => Math.min(maxSkillLv, nextLevels[sk.id] ?? 1)));
      const needEss = getSkillUpgradeEssenceCost(minLv);
      const needGold = getSkillUpgradeGoldCost(minLv);
      showToast(
        state.skillEssence < needEss
          ? `Need ${needEss} Essence for Lv.${minLv + 1}`
          : `Need ${needGold}G for Lv.${minLv + 1}`
      );
      return;
    }

    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: nextGold,
      skillEssence: nextEssence,
      skillLevels: nextLevels,
    }));

    const minAfter = Math.min(...pool.map((sk) => nextLevels[sk.id] ?? 1));
    const maxAfter = Math.max(...pool.map((sk) => nextLevels[sk.id] ?? 1));
    const rangeLabel = minAfter === maxAfter ? `All Lv.${minAfter}` : `Lv.${minAfter}–${maxAfter}`;
    showToast(`Quick Skill Upgrade: +${upgradedCount} lv (${rangeLabel})`);
  };

  const handleAutoEquipSkills = () => {
    const res = autoEquipBestSkills(state);
    if (!res.changed) {
      showToast('Already using strongest skills');
      return;
    }
    sound.playUpgrade();
    setState(res.nextState);
    showToast('Equipped best skills for class');
  };

  // Unlocking new Light skills uses Skill Shards if any exist from legacy saves
  const handleUnlockSkillWithShards = (skillId: string) => {
    const sk = SKILLS.find((s) => s.id === skillId);
    if (!sk || sk.origin === 'Dark') return;
    if (sk.requiresAct2 && !hasTerravoraUnlocked(state)) {
      showToast('Terravora skills unlock in Act II!');
      return;
    }
    if (state.unlockedSkills.includes(skillId)) return;
    const curShards = state.skillShards[skillId] ?? 0;
    const unlockCost = sk.unlockCostShards ?? 5;
    if (curShards < unlockCost) return;
    sound.playUpgrade();

    setState((prev) => {
      let nextEquipped = prev.equippedSkills;
      if (
        !sk.isUltimate &&
        canHeroUseSkill(
          sk,
          prev.heroClass,
          prev.ascendedClass,
          prev.act3AscendedClass,
          hasTerravoraUnlocked(prev),
          hasAetherisUnlocked(prev)
        ) &&
        nextEquipped.length < 3 &&
        !nextEquipped.includes(skillId)
      ) {
        nextEquipped = [...nextEquipped, skillId];
      }
      const minRar = getDefaultSkillRarity(sk);
      const existingRar = prev.skillRarities?.[skillId];
      const safeRar =
        existingRar && RARITY_ORDER.indexOf(existingRar) >= RARITY_ORDER.indexOf(minRar)
          ? existingRar
          : minRar;
      return {
        ...prev,
        skillShards: { ...prev.skillShards, [skillId]: curShards - unlockCost },
        unlockedSkills: [...prev.unlockedSkills, skillId],
        equippedSkills: nextEquipped,
        skillLevels: {
          ...prev.skillLevels,
          [skillId]: 1,
        },
        skillRarities: {
          ...prev.skillRarities,
          [skillId]: safeRar,
        },
        skillStars: {
          ...prev.skillStars,
          [skillId]: prev.skillStars?.[skillId] ?? 0,
        },
      };
    });
    showToast(`Unlocked ${sk.name}!`);
  };

  // Skill Shards (from duplicate skill pulls) add Stars (0->5) and Ascend Rarity (Common->Ancient in Act III).
  // Mythic ★1 → Ancient ★5 requires massive Shards + Skill Essence + Gold + Star Shards.
  const handleAscendSkill = (skillId: string) => {
    const sk = SKILLS.find((s) => s.id === skillId);
    if (!sk || sk.origin === 'Dark') return;
    if (!state.unlockedSkills.includes(skillId)) return;

    const rarity = state.skillRarities?.[skillId] ?? getDefaultSkillRarity(sk);
    const stars = state.skillStars?.[skillId] ?? 0;
    const curShards = state.skillShards[skillId] ?? 0;

    if (stars < SKILL_MAX_STARS) {
      const cost = getSkillAscensionCost(rarity, stars);
      if (curShards < cost.shards) {
        showToast(`Need ${cost.shards} ${sk.name} Shards`);
        return;
      }
      if (state.skillEssence < cost.skillEssence) {
        showToast(`Need ${cost.skillEssence.toLocaleString()} Skill Essence`);
        return;
      }
      if (state.gold < cost.gold) {
        showToast(`Need ${cost.gold.toLocaleString()} Gold`);
        return;
      }
      if (state.starShards < cost.starShards) {
        showToast(`Need ${cost.starShards.toLocaleString()} Star Shards`);
        return;
      }
      sound.playUpgrade();
      const nextStars = stars + 1;
      setState((prev) => ({
        ...prev,
        gold: prev.gold - cost.gold,
        skillEssence: prev.skillEssence - cost.skillEssence,
        starShards: prev.starShards - cost.starShards,
        skillShards: { ...prev.skillShards, [skillId]: (prev.skillShards[skillId] ?? 0) - cost.shards },
        skillStars: { ...prev.skillStars, [skillId]: nextStars },
      }));
      showToast(`${sk.name} → ${RARITY_CONFIG[rarity].label} ★${nextStars}`);
      return;
    }

    const nextRarity = getNextSkillRarity(rarity, getMaxSkillRarity(state));
    if (!nextRarity) {
      showToast(`${sk.name} is at Max Ascension (${RARITY_CONFIG[rarity].label} ★5)`);
      return;
    }

    const cost = getSkillAscensionCost(rarity, stars);
    if (curShards < cost.shards) {
      showToast(`Need ${cost.shards} ${sk.name} Shards to Ascend`);
      return;
    }
    if (state.skillEssence < cost.skillEssence) {
      showToast(`Need ${cost.skillEssence.toLocaleString()} Skill Essence to Ascend`);
      return;
    }
    if (state.gold < cost.gold) {
      showToast(`Need ${cost.gold.toLocaleString()} Gold to Ascend`);
      return;
    }
    if (state.starShards < cost.starShards) {
      showToast(`Need ${cost.starShards.toLocaleString()} Star Shards to Ascend`);
      return;
    }
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: prev.gold - cost.gold,
      skillEssence: prev.skillEssence - cost.skillEssence,
      starShards: prev.starShards - cost.starShards,
      skillShards: { ...prev.skillShards, [skillId]: (prev.skillShards[skillId] ?? 0) - cost.shards },
      skillRarities: { ...prev.skillRarities, [skillId]: nextRarity },
      skillStars: { ...prev.skillStars, [skillId]: 0 },
    }));
    showToast(`${sk.name} Ascended → ${RARITY_CONFIG[nextRarity].label}!`);
  };

  const handleToggleEquipSkill = (skillId: string) => {
    const sk = SKILLS.find((s) => s.id === skillId);
    if (
      !sk ||
      sk.isUltimate ||
      !canHeroUseSkill(
        sk,
        state.heroClass,
        state.ascendedClass,
        state.act3AscendedClass,
        hasTerravoraUnlocked(state),
        hasAetherisUnlocked(state)
      )
    ) {
      return;
    }
    sound.playClick();
    setState((prev) => {
      const exists = prev.equippedSkills.includes(skillId);
      if (exists) {
        if (prev.equippedSkills.length <= 1) return prev;
        return { ...prev, equippedSkills: prev.equippedSkills.filter((id) => id !== skillId) };
      }
      const next = [...prev.equippedSkills, skillId].slice(-3);
      return { ...prev, equippedSkills: next };
    });
  };

  const handleEquipUltimate = (skillId: string) => {
    const sk = SKILLS.find((s) => s.id === skillId);
    if (
      !sk ||
      !sk.isUltimate ||
      !state.unlockedSkills.includes(skillId) ||
      !canHeroUseSkill(
        sk,
        state.heroClass,
        state.ascendedClass,
        state.act3AscendedClass,
        hasTerravoraUnlocked(state),
        hasAetherisUnlocked(state)
      )
    ) {
      return;
    }
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      equippedUltimate: skillId,
    }));
    showToast(`Equipped Ultimate: ${sk.name}`);
  };

  const handleSelectFamiliar = (id: string) => {
    if (!state.familiarUnlocked || (state.ownedFamiliars[id] ?? 0) <= 0) return;
    sound.playClick();
    setState((prev) => ({ ...prev, activeFamiliarId: id }));
  };

  const handleHatchFamiliar = (id: string) => {
    const fam = FAMILIARS.find((f) => f.id === id);
    if (!fam) return;
    if (isAct3Familiar(fam) && !hasAetherisUnlocked(state)) {
      showToast('Unlock Aetheris (Act III) first!');
      return;
    }
    if ((state.ownedFamiliars[id] ?? 0) > 0) return;
    if (!isFamiliarMilestoneUnlocked(fam, state)) {
      showToast(`Reach ${fam.unlockLabel} first!`);
      return;
    }
    const needDew = fam.hatchCost.spiritDew ?? 0;
    const needFruit = fam.hatchCost.soulFruit ?? 0;
    const needGold = fam.hatchCost.gold ?? 0;
    if ((state.materials.spiritDew ?? 0) < needDew) {
      showToast(`Need ${needDew} Spirit Dew to hatch ${fam.name}`);
      return;
    }
    if ((state.materials.soulFruit ?? 0) < needFruit) {
      showToast(`Need ${needFruit} Soul Fruit to hatch ${fam.name}`);
      return;
    }
    if (state.gold < needGold) {
      showToast(`Need ${needGold}G to hatch ${fam.name}`);
      return;
    }
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      familiarUnlocked: true,
      gold: prev.gold - needGold,
      materials: {
        ...prev.materials,
        spiritDew: Math.max(0, (prev.materials.spiritDew ?? 0) - needDew),
        soulFruit: Math.max(0, (prev.materials.soulFruit ?? 0) - needFruit),
      },
      ownedFamiliars: {
        ...prev.ownedFamiliars,
        [id]: 1,
      },
      activeFamiliarId: prev.activeFamiliarId ?? id,
    }));
    showToast(`Hatched ${fam.name}!`);
  };

  const handleTrainFamiliar = (id: string) => {
    if (!state.familiarUnlocked) return;
    const maxFamLv = getMaxFamiliarLevel(state);
    const lv = state.ownedFamiliars[id] ?? 0;
    if (lv <= 0) {
      showToast('Hatch this familiar first');
      return;
    }
    if (lv >= maxFamLv) {
      showToast(`Familiar at Max (Lv.${maxFamLv})`);
      return;
    }
    const cost = getFamiliarTrainCost(lv);
    if (state.gold < cost.gold) {
      showToast(`Need ${formatCompact(cost.gold)}G`);
      return;
    }
    if ((state.materials.spiritDew ?? 0) < cost.spiritDew) {
      showToast(`Need ${formatCompact(cost.spiritDew)} Spirit Dew`);
      return;
    }
    if ((state.materials.soulFruit ?? 0) < cost.soulFruit) {
      showToast(`Need ${formatCompact(cost.soulFruit)} Soul Fruit`);
      return;
    }
    if (state.starShards < cost.starShards) {
      showToast(`Need ${formatCompact(cost.starShards)} Star Shards`);
      return;
    }
    const fam = FAMILIARS.find((f) => f.id === id);
    const nextLv = Math.min(maxFamLv, lv + 1);
    const prevStage = getFamiliarEvolutionStage(lv);
    const nextStage = getFamiliarEvolutionStage(nextLv);
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: prev.gold - cost.gold,
      starShards: prev.starShards - cost.starShards,
      materials: {
        ...prev.materials,
        spiritDew: Math.max(0, (prev.materials.spiritDew ?? 0) - cost.spiritDew),
        soulFruit: Math.max(0, (prev.materials.soulFruit ?? 0) - cost.soulFruit),
      },
      ownedFamiliars: {
        ...prev.ownedFamiliars,
        [id]: Math.min(getMaxFamiliarLevel(prev), lv + 1),
      },
    }));
    if (nextStage.stage > prevStage.stage) {
      showToast(`${fam?.name ?? 'Familiar'} evolved into ${nextStage.label} (Lv.${nextLv})! New Skill & Tree Page ${nextStage.stage} unlocked!`);
    } else {
      showToast(`${fam?.name ?? 'Familiar'} Lv.${nextLv}!`);
    }
  };

  const handleQuickTrainFamiliar = (id: string) => {
    if (!state.familiarUnlocked) return;
    const maxFamLv = getMaxFamiliarLevel(state);
    const startLv = state.ownedFamiliars[id] ?? 0;
    if (startLv <= 0) {
      showToast('Hatch this familiar first');
      return;
    }
    if (startLv >= maxFamLv) {
      showToast(`Familiar at Max (Lv.${maxFamLv})`);
      return;
    }
    let simGold = state.gold;
    let simDew = state.materials.spiritDew ?? 0;
    let simFruit = state.materials.soulFruit ?? 0;
    let simShards = state.starShards;
    let curLv = startLv;
    while (curLv < maxFamLv) {
      const c = getFamiliarTrainCost(curLv);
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
      curLv += 1;
    }
    if (curLv === startLv) {
      const nextCost = getFamiliarTrainCost(startLv);
      showToast(`Need ${formatCompact(nextCost.spiritDew)} Dew${nextCost.soulFruit ? `, ${formatCompact(nextCost.soulFruit)} Fruit` : ''}${nextCost.starShards ? `, ${formatCompact(nextCost.starShards)} Shards` : ''} & ${formatCompact(nextCost.gold)}G`);
      return;
    }
    const fam = FAMILIARS.find((f) => f.id === id);
    const gained = curLv - startLv;
    const prevStage = getFamiliarEvolutionStage(startLv);
    const nextStage = getFamiliarEvolutionStage(curLv);
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: simGold,
      starShards: simShards,
      materials: {
        ...prev.materials,
        spiritDew: simDew,
        soulFruit: simFruit,
      },
      ownedFamiliars: {
        ...prev.ownedFamiliars,
        [id]: curLv,
      },
    }));
    if (nextStage.stage > prevStage.stage) {
      showToast(`${fam?.name ?? 'Familiar'} → Lv.${curLv} (+${gained}) · Evolved to ${nextStage.label}!`);
    } else {
      showToast(`${fam?.name ?? 'Familiar'} Quick Trained → Lv.${curLv} (+${gained})!`);
    }
  };

  const handleUpgradeFamiliarSkill = (familiarId: string, nodeId: FamiliarSkillNodeId) => {
    if (!state.familiarUnlocked) return;
    const famLv = state.ownedFamiliars[familiarId] ?? 0;
    if (famLv <= 0) {
      showToast('Hatch this familiar first!');
      return;
    }
    const tree = getFamiliarSkillTree(familiarId);
    const nodeDef = tree.find((n) => n.id === nodeId);
    if (!nodeDef) return;
    if (!isFamiliarNodeUnlocked(familiarId, nodeDef, state.familiarSkillTrees, famLv)) {
      const reqLv = nodeDef.minFamiliarLevel ?? 1;
      if (famLv < reqLv) {
        showToast(`Reach Familiar Lv.${reqLv} to unlock Page ${nodeDef.page}!`);
      } else {
        showToast('Unlock prerequisite node first!');
      }
      return;
    }
    const curRank = getFamiliarNodeRank(state.familiarSkillTrees, familiarId, nodeId);
    if (curRank >= nodeDef.maxRank) {
      showToast(`${nodeDef.name} is at max rank`);
      return;
    }
    const cost = getFamiliarSkillCost(nodeDef, curRank);
    if ((state.materials.spiritDew ?? 0) < cost.spiritDew) {
      showToast(`Need ${cost.spiritDew} Spirit Dew`);
      return;
    }
    if ((state.materials.soulFruit ?? 0) < cost.soulFruit) {
      showToast(`Need ${cost.soulFruit} Soul Fruit`);
      return;
    }
    if (state.starShards < cost.starShards) {
      showToast(`Need ${cost.starShards} Star Shards`);
      return;
    }
    sound.playUpgrade();
    setState((prev) => {
      const prevTree = prev.familiarSkillTrees?.[familiarId] ?? {};
      return {
        ...prev,
        starShards: prev.starShards - cost.starShards,
        materials: {
          ...prev.materials,
          spiritDew: Math.max(0, (prev.materials.spiritDew ?? 0) - cost.spiritDew),
          soulFruit: Math.max(0, (prev.materials.soulFruit ?? 0) - cost.soulFruit),
        },
        familiarSkillTrees: {
          ...(prev.familiarSkillTrees ?? {}),
          [familiarId]: {
            ...prevTree,
            [nodeId]: curRank + 1,
          },
        },
      };
    });
    showToast(`${nodeDef.name} Rank ${curRank + 1}!`);
  };

  const handlePromoteRank = () => {
    const dynMaxRankIdx = getMaxRankIndex(state);
    const dynMaxHeroLv = getMaxHeroLevel(state);
    const rankIdx = Math.min(state.rankIndex, dynMaxRankIdx);
    const rank = RANK_TIERS[rankIdx];
    const promoCost = getRankPromotionCost(rankIdx, dynMaxRankIdx);
    if (!promoCost || rankIdx >= dynMaxRankIdx) {
      showToast(`Already at max rank (Lv.${dynMaxHeroLv})`);
      return;
    }
    if (state.level < rank.cap) {
      showToast(`Reach Lv.${rank.cap} before promoting!`);
      return;
    }
    if (state.gold < promoCost.gold) {
      showToast(`Need ${promoCost.gold}G to promote`);
      return;
    }
    const haveMat = state.materials[promoCost.materialKey] ?? 0;
    if (haveMat < promoCost.materialCount) {
      showToast(`Need ${promoCost.materialCount}× ${promoCost.materialName}`);
      return;
    }

    sound.playUpgrade();

    const nextRankIdx = Math.min(dynMaxRankIdx, state.rankIndex + 1);
    const nextRank = RANK_TIERS[nextRankIdx];
    const maxNextCap = Math.min(nextRank.cap, dynMaxHeroLv);
    let previewLv = state.level;
    let previewExp = state.exp;
    while (previewLv < maxNextCap) {
      const needed = getExpForNextLevel(previewLv);
      if (previewExp >= needed) {
        previewExp -= needed;
        previewLv += 1;
      } else {
        break;
      }
    }
    if (previewLv >= dynMaxHeroLv) {
      previewLv = dynMaxHeroLv;
      previewExp = 0;
    }

    setState((prev) => {
      const pMaxRankIdx = getMaxRankIndex(prev);
      const pMaxHeroLv = getMaxHeroLevel(prev);
      const curIdx = Math.min(prev.rankIndex, pMaxRankIdx);
      const curRank = RANK_TIERS[curIdx];
      const cost = getRankPromotionCost(curIdx, pMaxRankIdx);
      if (!cost || prev.level < curRank.cap || curIdx >= pMaxRankIdx) return prev;
      if (prev.gold < cost.gold || (prev.materials[cost.materialKey] ?? 0) < cost.materialCount) {
        return prev;
      }
      const targetIdx = curIdx + 1;
      const targetRank = RANK_TIERS[targetIdx];
      const nextCap = Math.min(targetRank.cap, pMaxHeroLv);
      let lv = prev.level;
      let exp = prev.exp;
      while (lv < nextCap) {
        const needed = getExpForNextLevel(lv);
        if (exp >= needed) {
          exp -= needed;
          lv += 1;
        } else {
          break;
        }
      }
      let overflowAdd = 0;
      if (lv >= pMaxHeroLv) {
        lv = pMaxHeroLv;
        overflowAdd = Math.max(0, exp);
        exp = 0;
      }
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        materials: {
          ...prev.materials,
          [cost.materialKey]: (prev.materials[cost.materialKey] ?? 0) - cost.materialCount,
        },
        rankIndex: targetIdx,
        level: lv,
        exp,
        overflowExp: (prev.overflowExp ?? 0) + overflowAdd,
      };
    });

    const gained = previewLv - state.level;
    showToast(
      gained > 0
        ? `Promoted to ${nextRank.name}! (Lv.${state.level} → Lv.${previewLv})`
        : `Promoted to ${nextRank.name}!`
    );
  };

  const handleCollectIdle = (
    gold: number,
    exp: number,
    extras?: { wood?: number; stone?: number; ore?: number; essence?: number; shards?: number }
  ) => {
    const wood = extras?.wood ?? 0;
    const stone = extras?.stone ?? 0;
    const ore = extras?.ore ?? 0;
    const essence = extras?.essence ?? 0;
    const shards = extras?.shards ?? 0;
    sound.playUpgrade();
    setState((prev) => ({
      ...applyExpAndRewards(prev, gold, exp, shards),
      skillEssence: prev.skillEssence + essence,
      materials: {
        ...prev.materials,
        wood: (prev.materials.wood ?? 0) + wood,
        stone: (prev.materials.stone ?? 0) + stone,
        ore: prev.materials.ore + ore,
      },
      lastIdleCollectAt: Date.now(),
    }));
    const items: Array<{ kind: ResourceKind; label: string }> = [
      { kind: 'gold', label: `+${formatCompact(gold)}` },
    ];
    if (wood > 0) items.push({ kind: 'wood', label: `+${wood}` });
    if (stone > 0) items.push({ kind: 'stone', label: `+${stone}` });
    if (ore > 0) items.push({ kind: 'ore', label: `+${ore}` });
    if (essence > 0) items.push({ kind: 'skillEssence', label: `+${essence}` });
    if (shards > 0) items.push({ kind: 'starShards', label: `+${shards}` });
    showLootBanner('Wagon Supplies Collected', items, `+${formatCompact(exp)} EXP`);
  };

  const handleUpgradeSettlement = (_settlementId: string) => {
    showToast('Settlements have fixed tiers — garrison an Army Corps to defend them!');
  };

  const handleRestCampfire = () => {
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      energy: 300,
      hearthBlessing: { battlesRemaining: 5, atkPct: 6, goldPct: 12 },
    }));
    showToast('Rested at Hearth · 300 Energy + 5-Battle Blessing!');
  };

  const handleSetPrayerFocus = (cls: HeroClassId) => {
    sound.playClick();
    setState((prev) => ({ ...prev, prayerFocusClass: cls }));
  };

  const handleSetSpecialPrayerTarget = (target: SpecialPrayerTargetClass) => {
    sound.playClick();
    setState((prev) => ({ ...prev, specialPrayerTargetClass: target }));
  };

  const handleExchangeSeal = () => {
    if (state.starShards < SEAL_SHARD_COST) return;
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      starShards: prev.starShards - SEAL_SHARD_COST,
      prayerSeals: prev.prayerSeals + 1,
    }));
    showToast(`Converted ${SEAL_SHARD_COST.toLocaleString()}✦ → 1 Prayer Seal`);
  };

  const handleExchangeSpecialSeal = () => {
    if (!hasTerravoraUnlocked(state)) {
      showToast('Special Prayer Seals unlock in Act II: Terravora!');
      return;
    }
    if (state.starShards < SPECIAL_SEAL_SHARD_COST) return;
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      starShards: prev.starShards - SPECIAL_SEAL_SHARD_COST,
      specialPrayerSeals: (prev.specialPrayerSeals ?? 0) + 1,
    }));
    showToast(`Forged ${SPECIAL_SEAL_SHARD_COST.toLocaleString()}✦ → 1 Special Seal`);
  };

  const pickWeightedActSkill = (
    candidates: typeof SKILLS,
    act2Weight: number,
    act3Weight = 0
  ): (typeof SKILLS)[number] => {
    const act3 = candidates.filter((s) => Boolean(s.requiresAct3));
    const act2 = candidates.filter((s) => !s.requiresAct3 && Boolean(s.requiresAct2 || s.ascensionId));
    const act1 = candidates.filter((s) => !s.requiresAct3 && !s.requiresAct2 && !s.ascensionId);
    if (act3.length > 0 && act3Weight > 0) {
      if (Math.random() < act3Weight) {
        return act3[Math.floor(Math.random() * act3.length)];
      }
      const rest = [...act2, ...act1];
      if (rest.length > 0) {
        if (act2.length > 0 && act1.length > 0) {
          const bucket = Math.random() < act2Weight ? act2 : act1;
          return bucket[Math.floor(Math.random() * bucket.length)];
        }
        return rest[Math.floor(Math.random() * rest.length)];
      }
      return act3[Math.floor(Math.random() * act3.length)];
    }
    if (act2.length > 0 && act1.length > 0) {
      const bucket = Math.random() < act2Weight ? act2 : act1;
      return bucket[Math.floor(Math.random() * bucket.length)];
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  };

  const executePrayerPulls = (
    count: 1 | 10,
    isFreeDaily: boolean
  ): PrayerRewardItem[] | null => {
    const act2Unlocked = hasTerravoraUnlocked(state);
    const act3Unlocked = hasAetherisUnlocked(state);
    const today = getTodayDayKey();
    if (isFreeDaily) {
      if (state.dailyFreePrayerDay === today) {
        showToast('Daily Free Prayer already claimed today!');
        return null;
      }
    } else if (state.prayerSeals < count) {
      return null;
    }

    // NOTE: Standard Prayer pool & rates come from src/utils/gachaOdds.ts (shared with Odds List popup).
    const pool = getStandardPrayerPool(state, act2Unlocked, act3Unlocked);
    if (pool.length === 0) {
      showToast('No skills available in Prayer pool!');
      return null;
    }
    sound.playUpgrade();

    const results: PrayerRewardItem[] = [];
    let nextPity = state.prayerPity;
    const nextShards = { ...state.skillShards };
    const nextUnlocked = [...state.unlockedSkills];
    const nextEquippedSkills = [...state.equippedSkills];
    const nextLevels = { ...state.skillLevels };
    const nextRarities = { ...state.skillRarities };
    const nextStars = { ...state.skillStars };

    for (let i = 0; i < count; i++) {
      nextPity += 1;
      const isPityTrigger = nextPity >= PRAYER_CONFIG.standard.pityCap;
      if (isPityTrigger) nextPity = 0;

      const lockedPool = pool.filter((s) => !nextUnlocked.includes(s.id));
      const newSkillChance = act3Unlocked
        ? PRAYER_CONFIG.standard.newSkillChanceAct3
        : act2Unlocked
        ? PRAYER_CONFIG.standard.newSkillChanceAct2
        : PRAYER_CONFIG.standard.newSkillChanceAct1;
      const picked =
        lockedPool.length > 0 && (isPityTrigger || Math.random() < newSkillChance)
          ? pickWeightedActSkill(
              lockedPool,
              PRAYER_CONFIG.standard.act2Weight,
              act3Unlocked ? PRAYER_CONFIG.standard.act3Weight : 0
            )
          : pickWeightedActSkill(
              pool,
              PRAYER_CONFIG.standard.act2Weight,
              act3Unlocked ? PRAYER_CONFIG.standard.act3Weight : 0
            );

      const alreadyUnlocked = nextUnlocked.includes(picked.id);
      let shardsGained = 0;
      const essenceGained = 0;
      let unlockedNow = false;

      if (alreadyUnlocked) {
        shardsGained = picked.requiresAct3
          ? isPityTrigger
            ? 5
            : Math.random() < 0.35
            ? 4
            : 3
          : picked.requiresAct2
          ? isPityTrigger
            ? 4
            : Math.random() < 0.25
            ? 3
            : 2
          : isPityTrigger
          ? 3
          : Math.random() < 0.15
          ? 2
          : 1;
        nextShards[picked.id] = (nextShards[picked.id] ?? 0) + shardsGained;
      } else {
        nextUnlocked.push(picked.id);
        nextLevels[picked.id] = nextLevels[picked.id] ?? 1;
        nextRarities[picked.id] =
          nextRarities[picked.id] ?? getDefaultSkillRarity(picked);
        nextStars[picked.id] = nextStars[picked.id] ?? 0;
        unlockedNow = true;
        if (
          !picked.isUltimate &&
          canHeroUseSkill(
            picked,
            state.heroClass,
            state.ascendedClass,
            state.act3AscendedClass,
            act2Unlocked,
            act3Unlocked
          ) &&
          nextEquippedSkills.length < 3 &&
          !nextEquippedSkills.includes(picked.id)
        ) {
          nextEquippedSkills.push(picked.id);
        }
      }

      results.push({
        skillId: picked.id,
        name: picked.name,
        element: picked.element,
        shardsGained,
        essenceGained,
        unlockedNow,
        isFeatured: isPityTrigger || unlockedNow,
        isAct2: Boolean(picked.requiresAct2 && !picked.requiresAct3),
        isAct3: Boolean(picked.requiresAct3),
        classType: picked.classType,
      });
    }

    setState((prev) => ({
      ...prev,
      prayerSeals: isFreeDaily ? prev.prayerSeals : prev.prayerSeals - count,
      dailyFreePrayerDay: isFreeDaily ? today : prev.dailyFreePrayerDay,
      prayersToday: prev.prayersToday + count,
      prayerPity: nextPity,
      skillShards: nextShards,
      skillRarities: nextRarities,
      skillStars: nextStars,
      unlockedSkills: nextUnlocked,
      equippedSkills: nextEquippedSkills,
      skillLevels: nextLevels,
      ...addDailyProgress(prev, { prayers: count }),
      statsTracker: { ...prev.statsTracker, prayers: prev.statsTracker.prayers + count },
    }));

    return results;
  };

  const handlePray = (count: 1 | 10): PrayerRewardItem[] | null =>
    executePrayerPulls(count, false);

  const handleFreeDailyPrayer = (): PrayerRewardItem[] | null =>
    executePrayerPulls(1, true);

  const executeSpecialPrayerPulls = (count: 1 | 10): PrayerRewardItem[] | null => {
    if (!hasTerravoraUnlocked(state)) {
      showToast('Special Prayer unlocks in Act II: Terravora!');
      return null;
    }
    if ((state.specialPrayerSeals ?? 0) < count) {
      showToast(`Need ${count} Special Seal${count > 1 ? 's' : ''}`);
      return null;
    }

    // NOTE: Special Prayer pool & rates come from src/utils/gachaOdds.ts (shared with Odds List popup).
    const act3Unlocked = hasAetherisUnlocked(state);
    const rawTarget: SpecialPrayerTargetClass = state.specialPrayerTargetClass ?? state.heroClass;
    const isAct3Target =
      rawTarget === 'paladin' ||
      rawTarget === 'slayer' ||
      rawTarget === 'priest' ||
      rawTarget === 'archmage';
    const target: SpecialPrayerTargetClass =
      isAct3Target && !act3Unlocked ? state.heroClass : rawTarget;
    const pool = getSpecialPrayerPool(target, act3Unlocked);
    if (pool.length === 0) {
      showToast('No skills available for this class focus!');
      return null;
    }
    sound.playUpgrade();

    const results: PrayerRewardItem[] = [];
    let nextPity = state.specialPrayerPity ?? 0;
    const nextShards = { ...state.skillShards };
    const nextUnlocked = [...state.unlockedSkills];
    const nextEquippedSkills = [...state.equippedSkills];
    const nextLevels = { ...state.skillLevels };
    const nextRarities = { ...state.skillRarities };
    const nextStars = { ...state.skillStars };

    for (let i = 0; i < count; i++) {
      nextPity += 1;
      const isPityTrigger = nextPity >= PRAYER_CONFIG.special.pityCap;
      if (isPityTrigger) nextPity = 0;

      const lockedPool = pool.filter((s) => !nextUnlocked.includes(s.id));
      const picked =
        lockedPool.length > 0 && (isPityTrigger || Math.random() < PRAYER_CONFIG.special.newSkillChance)
          ? pickWeightedActSkill(
              lockedPool,
              PRAYER_CONFIG.special.act2Weight,
              act3Unlocked ? PRAYER_CONFIG.special.act3Weight : 0
            )
          : pickWeightedActSkill(
              pool,
              PRAYER_CONFIG.special.act2Weight,
              act3Unlocked ? PRAYER_CONFIG.special.act3Weight : 0
            );

      const alreadyUnlocked = nextUnlocked.includes(picked.id);
      let shardsGained = 0;
      const essenceGained = 0;
      let unlockedNow = false;

      if (alreadyUnlocked) {
        const baseShards = isPityTrigger ? 5 : Math.random() < 0.35 ? 4 : 3;
        shardsGained = picked.requiresAct3 ? baseShards + 1 : baseShards;
        nextShards[picked.id] = (nextShards[picked.id] ?? 0) + shardsGained;
      } else {
        nextUnlocked.push(picked.id);
        nextLevels[picked.id] = nextLevels[picked.id] ?? 1;
        nextRarities[picked.id] =
          nextRarities[picked.id] ?? getDefaultSkillRarity(picked);
        nextStars[picked.id] = nextStars[picked.id] ?? 0;
        unlockedNow = true;
        if (
          !picked.isUltimate &&
          canHeroUseSkill(
            picked,
            state.heroClass,
            state.ascendedClass,
            state.act3AscendedClass,
            true,
            act3Unlocked
          ) &&
          nextEquippedSkills.length < 3 &&
          !nextEquippedSkills.includes(picked.id)
        ) {
          nextEquippedSkills.push(picked.id);
        }
      }

      results.push({
        skillId: picked.id,
        name: picked.name,
        element: picked.element,
        shardsGained,
        essenceGained,
        unlockedNow,
        isFeatured: isPityTrigger || unlockedNow,
        isAct2: Boolean(picked.requiresAct2 && !picked.requiresAct3),
        isAct3: Boolean(picked.requiresAct3),
        classType: picked.classType,
        isSpecial: true,
      });
    }

    setState((prev) => ({
      ...prev,
      specialPrayerSeals: Math.max(0, (prev.specialPrayerSeals ?? 0) - count),
      prayersToday: prev.prayersToday + count,
      specialPrayerPity: nextPity,
      skillShards: nextShards,
      skillRarities: nextRarities,
      skillStars: nextStars,
      unlockedSkills: nextUnlocked,
      equippedSkills: nextEquippedSkills,
      skillLevels: nextLevels,
      statsTracker: { ...prev.statsTracker, prayers: prev.statsTracker.prayers + count },
    }));

    return results;
  };

  const handleSpecialPray = (count: 1 | 10): PrayerRewardItem[] | null =>
    executeSpecialPrayerPulls(count);

  const handlePullFamiliarEgg = (count: 1 | 10): FamiliarEggResult[] | null => {
    if (!isPrologueCleared(state)) {
      showToast('Break the Siege of Valenport first!');
      return null;
    }
    const dewCost = count === 10 ? FAMILIAR_EGG_DEW_TEN : FAMILIAR_EGG_DEW_SINGLE;
    if ((state.materials.spiritDew ?? 0) < dewCost) {
      showToast(`Need ${dewCost} Spirit Dew`);
      return null;
    }
    sound.playUpgrade();

    let nextPity = state.familiarHatchPity ?? 0;
    const nextOwned = { ...state.ownedFamiliars };
    const nextStars = { ...(state.familiarStars ?? {}) };
    const nextFamTraits: Record<string, string> = { ...(state.familiarTraits ?? {}) };
    let nextFamTraitPityLeg = state.familiarTraitPityLeg ?? 0;
    let nextFamTraitPityMythic = state.familiarTraitPityMythic ?? 0;
    const discoveredFamSet = new Set(state.discoveredFamiliarTraits ?? []);
    const actLevel: 1 | 2 | 3 = hasAetherisUnlocked(state)
      ? 3
      : hasTerravoraUnlocked(state)
      ? 2
      : 1;
    let nextActiveFam = state.activeFamiliarId;
    let fruitGain = 0;
    let dewRefund = 0;
    let shardGain = 0;
    let goldGain = 0;
    const results: FamiliarEggResult[] = [];
    const baseStamp = Date.now();

    // NOTE: Spirit Egg rates come from FAMILIAR_EGG_RATES (src/utils/gachaOdds.ts).
    for (let i = 0; i < count; i++) {
      nextPity += 1;
      const isGuaranteedPity = nextPity >= FAMILIAR_EGG_RATES.pityCap;
      const hitFamiliar = isGuaranteedPity || Math.random() < FAMILIAR_EGG_RATES.familiarChance;
      const entryId = `egg_${baseStamp}_${i}_${Math.floor(Math.random() * 999)}`;

      if (hitFamiliar) {
        nextPity = 0;
        const availableFams = getAvailableFamiliars(state);
        const upgradable = availableFams.filter(
          (f) => (nextOwned[f.id] ?? 0) <= 0 || (nextStars[f.id] ?? 1) < 5
        );
        const fam =
          upgradable.length > 0 && Math.random() < FAMILIAR_EGG_RATES.upgradableBias
            ? upgradable[Math.floor(Math.random() * upgradable.length)]
            : availableFams[Math.floor(Math.random() * availableFams.length)];

        const curLv = nextOwned[fam.id] ?? 0;
        const curStar = nextStars[fam.id] ?? (curLv > 0 ? 1 : 0);

        // Auto-roll a Familiar Trait (Act-gated, keeps higher tier automatically on dupes)
        const rolled = rollTraitFromPool(
          FAMILIAR_TRAITS,
          actLevel,
          nextFamTraitPityLeg,
          nextFamTraitPityMythic,
          FAMILIAR_TRAIT_PITY_LEGENDARY,
          FAMILIAR_TRAIT_PITY_MYTHIC
        );
        nextFamTraitPityLeg = rolled.nextPityLegendary;
        nextFamTraitPityMythic = rolled.nextPityMythic;
        discoveredFamSet.add(rolled.trait.id);
        const prevTrait = nextFamTraits[fam.id] ? FAMILIAR_TRAIT_MAP[nextFamTraits[fam.id]] : null;
        let traitKeptUpgrade = false;
        if (!prevTrait || TRAIT_TIER_RANK[rolled.trait.tier] > TRAIT_TIER_RANK[prevTrait.tier]) {
          nextFamTraits[fam.id] = rolled.trait.id;
          traitKeptUpgrade = Boolean(prevTrait);
        }

        if (curLv <= 0) {
          nextOwned[fam.id] = 1;
          nextStars[fam.id] = 1;
          if (!nextActiveFam) nextActiveFam = fam.id;
          results.push({
            id: entryId,
            kind: 'familiar',
            label: fam.name,
            subLabel: `${
              isGuaranteedPity ? 'Pity Hatch' : 'New Companion'
            } · Trait: ${rolled.trait.name} (${rolled.trait.tier.toUpperCase()})`,
            familiarId: fam.id,
            newStar: 1,
            isNewFamiliar: true,
            isGuaranteedPity,
            traitId: rolled.trait.id,
          });
        } else if (curStar < 5) {
          const newStar = curStar + 1;
          nextStars[fam.id] = newStar;
          results.push({
            id: entryId,
            kind: 'familiar',
            label: fam.name,
            subLabel: `→ ${newStar}★ · ${
              traitKeptUpgrade
                ? `Trait UP: ${rolled.trait.name}!`
                : `Rolled ${rolled.trait.name} (${rolled.trait.tier})`
            }`,
            familiarId: fam.id,
            newStar,
            isGuaranteedPity,
            traitId: rolled.trait.id,
            traitKeptUpgrade,
          });
        } else {
          shardGain += 12;
          results.push({
            id: entryId,
            kind: 'starShards',
            label: '+12 Star Shards',
            subLabel: `${fam.name} 5★ · ${
              traitKeptUpgrade ? `Trait UP: ${rolled.trait.name}!` : 'Max Dupe'
            }`,
            familiarId: fam.id,
            amount: 12,
            traitId: traitKeptUpgrade ? rolled.trait.id : undefined,
            traitKeptUpgrade,
          });
        }
      } else {
        const roll = Math.random();
        if (roll < 0.28) {
          fruitGain += 1;
          results.push({
            id: entryId,
            kind: 'soulFruit',
            label: '+1 Soul Fruit',
            subLabel: 'Skill Tree Catalyst',
            amount: 1,
          });
        } else if (roll < 0.56) {
          const amt = 8 + Math.floor(Math.random() * 7);
          shardGain += amt;
          results.push({
            id: entryId,
            kind: 'starShards',
            label: `+${amt} Star Shards`,
            subLabel: 'Grove Blessing',
            amount: amt,
          });
        } else if (roll < 0.84) {
          const amt = 180 + Math.floor(Math.random() * 161);
          goldGain += amt;
          results.push({
            id: entryId,
            kind: 'gold',
            label: `+${amt}G`,
            subLabel: 'Fey Treasure',
            amount: amt,
          });
        } else {
          const amt = 2 + Math.floor(Math.random() * 2);
          dewRefund += amt;
          results.push({
            id: entryId,
            kind: 'spiritDew',
            label: `+${amt} Spirit Dew`,
            subLabel: 'Dew Spring Echo',
            amount: amt,
          });
        }
      }
    }

    setState((prev) => ({
      ...prev,
      familiarUnlocked: true,
      gold: prev.gold + goldGain,
      starShards: prev.starShards + shardGain,
      familiarHatchPity: nextPity,
      ownedFamiliars: nextOwned,
      familiarStars: nextStars,
      familiarTraits: nextFamTraits,
      familiarTraitPityLeg: nextFamTraitPityLeg,
      familiarTraitPityMythic: nextFamTraitPityMythic,
      discoveredFamiliarTraits: Array.from(discoveredFamSet),
      activeFamiliarId: nextActiveFam ?? null,
      materials: {
        ...prev.materials,
        spiritDew: Math.max(0, (prev.materials.spiritDew ?? 0) - dewCost + dewRefund),
        soulFruit: (prev.materials.soulFruit ?? 0) + fruitGain,
      },
    }));

    return results;
  };

  const handlePetFamiliar = () => {
    if (
      !isPrologueCleared(state) ||
      !state.familiarUnlocked ||
      !state.activeFamiliarId ||
      (state.ownedFamiliars[state.activeFamiliarId] ?? 0) <= 0
    ) {
      return;
    }
    const today = getTodayDayKey();
    if (state.lastFamiliarPetDay === today) {
      showToast('Already petted your familiar today!');
      return;
    }
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: prev.gold + 100,
      lastFamiliarPetDay: today,
      materials: {
        ...prev.materials,
        spiritDew: (prev.materials.spiritDew ?? 0) + 2,
      },
    }));
    showToast('Bonded with Familiar · +2 Spirit Dew & +100G!');
  };

  const handlePullRelics = (
    vaultId: 'water' | 'earth' | 'air',
    count: 1 | 10 | 50,
    options?: { freeDaily?: boolean; payMode?: 'gold' | 'keys' }
  ): RelicPullSummary | null => {
    if (!isPrologueCleared(state)) {
      showToast('Break the Siege of Valenport first!');
      return null;
    }
    if (vaultId === 'earth' && !hasTerravoraUnlocked(state)) {
      showToast('Shatter the Eastern Storm-Wall first!');
      return null;
    }
    const airOpen =
      Boolean(state.reclaimedContinents?.includes('earth')) ||
      state.currentContinentId === 'air' ||
      Boolean(state.liberatedNodes?.includes('earth_harbinger')) ||
      Boolean(state.liberatedNodes?.includes('split_mesa_crag'));
    if (vaultId === 'air' && !airOpen) {
      showToast('Reclaim Terravora to unlock the Aetheris Sky-Vault!');
      return null;
    }
    const todayKey = getTodayDayKey();
    const isFreeDaily = count === 1 && Boolean(options?.freeDaily);
    if (isFreeDaily && state.dailyFreeRelicDay === todayKey) {
      showToast('Daily free Relic summon already claimed!');
      return null;
    }

    const vaultCosts = RELIC_PULL_GOLD_BY_VAULT[vaultId];
    const preferKeys = (options?.payMode ?? (state.gachaPayWithKeys ? 'keys' : 'gold')) === 'keys';
    const useKeys = !isFreeDaily && count <= 10 && preferKeys && (state.fortuneKeys ?? 0) >= count;
    const goldCost =
      isFreeDaily || useKeys
        ? 0
        : count === 50
        ? vaultCosts.x50
        : count === 10
        ? vaultCosts.x10
        : vaultCosts.x1;

    if (!isFreeDaily && preferKeys && count <= 10 && !useKeys) {
      showToast(`Need ${count} Fortune Key${count > 1 ? 's' : ''} (switch to Gold to pay with Gold)`);
      return null;
    }
    if (!isFreeDaily && !useKeys && state.gold < goldCost) {
      showToast(`Need ${goldCost.toLocaleString()} Gold${count <= 10 ? ` or ${count} Keys` : ''}`);
      return null;
    }

    const vaultPool = ALL_RELICS.filter((r) => r.continentId === vaultId);
    if (vaultPool.length === 0) return null;

    sound.playUpgrade();

    const norm = normalizeRelicLoadoutState(state);
    const nextRelics = { ...norm.relics };
    const nextStars: Record<string, number> = { ...norm.relicStars };
    const nextShards: Record<string, number> = { ...(state.relicShards ?? {}) };
    const nextEquipped = [...norm.equippedRelics];
    const unlockedSlots = getUnlockedRelicSlotCount(state);
    let nextDust = state.relicDust ?? 0;
    let totalDustGained = 0;
    let totalShardsGained = 0;
    let newCount = 0;
    let dupeCount = 0;
    let nextPulls = state.relicPulls ?? 0;
    let pityEpic = state.relicPityEpic ?? 0;
    let pityLegendary = state.relicPityLegendary ?? 0;
    let pityMythic = state.relicPityMythic ?? 0;

    const rarityRank: Record<RelicRarity, number> = {
      epic: 1,
      legendary: 2,
      mythic: 3,
    };
    let bestRarity: RelicRarity = 'epic';
    const items: RelicPullResultItem[] = [];
    const baseStamp = Date.now();

    const pickWithWishlist = (rarity: RelicRarity) => {
      const candidates = vaultPool.filter((r) => r.rarity === rarity);
      const pool = candidates.length > 0 ? candidates : vaultPool;
      const wishId =
        rarity === 'epic'
          ? state.relicWishlist?.epic
          : rarity === 'legendary'
          ? state.relicWishlist?.legendary
          : rarity === 'mythic'
          ? state.relicWishlist?.mythic
          : null;
      if (wishId && pool.some((r) => r.id === wishId)) {
        const weighted: typeof pool = [];
        pool.forEach((r) => {
          weighted.push(r);
          if (r.id === wishId) weighted.push(r);
        });
        return weighted[Math.floor(Math.random() * weighted.length)];
      }
      return pool[Math.floor(Math.random() * pool.length)];
    };

    for (let i = 0; i < count; i++) {
      nextPulls += 1;
      const outcome = rollRelicVaultPullOutcome(
        pityEpic,
        pityLegendary,
        pityMythic,
        vaultPool
      );
      const picked = pickWithWishlist(outcome.rarity);

      if (outcome.kind === 'whole') {
        pityEpic = 0;
        if (picked.rarity === 'legendary' || picked.rarity === 'mythic') {
          pityLegendary = 0;
        } else {
          pityLegendary += 1;
        }
        if (picked.rarity === 'mythic') {
          pityMythic = 0;
        } else {
          pityMythic += 1;
        }
        if (rarityRank[picked.rarity] > rarityRank[bestRarity]) {
          bestRarity = picked.rarity;
        }

        const prevOwned = (nextRelics[picked.id] ?? 0) > 0;
        let dustGained = 0;
        let dupeShardsGained = 0;
        const isNew = !prevOwned;

        if (isNew) {
          nextRelics[picked.id] = 1;
          nextStars[picked.id] = nextStars[picked.id] ?? 0;
          newCount += 1;
          const emptySlot = nextEquipped.findIndex((s, idx) => idx < unlockedSlots && !s);
          if (emptySlot >= 0) {
            nextEquipped[emptySlot] = picked.id;
          }
        } else {
          dupeCount += 1;
          const curStars = nextStars[picked.id] ?? 0;
          if (curStars < MAX_RELIC_STARS) {
            // Whole Relic duplicate below 5★ awards its full base shard equivalent for Star Ascension
            dupeShardsGained = RELIC_SHARD_ASSEMBLY_COST[picked.rarity];
            nextShards[picked.id] = (nextShards[picked.id] ?? 0) + dupeShardsGained;
            totalShardsGained += dupeShardsGained;
          } else {
            dustGained = RELIC_MAX_DUPE_DUST[picked.rarity];
            nextDust += dustGained;
            totalDustGained += dustGained;
          }
        }

        items.push({
          id: `relpull_${baseStamp}_${i}_${Math.floor(Math.random() * 999)}`,
          relic: picked,
          kind: 'whole',
          isNew,
          dustGained,
          ...(dupeShardsGained > 0 ? { shardsGained: dupeShardsGained } : {}),
        });
      } else {
        // Relic Shards do not reset Whole-Relic pity counters
        pityEpic += 1;
        pityLegendary += 1;
        pityMythic += 1;

        const prevOwned = (nextRelics[picked.id] ?? 0) > 0;
        const curStars = nextStars[picked.id] ?? 0;
        if (prevOwned && curStars >= MAX_RELIC_STARS) {
          const dustPerShard = Math.max(1, Math.round(RELIC_MAX_DUPE_DUST[picked.rarity] / 10));
          const dustGained = dustPerShard * outcome.shardCount;
          nextDust += dustGained;
          totalDustGained += dustGained;
          items.push({
            id: `relpull_${baseStamp}_${i}_${Math.floor(Math.random() * 999)}`,
            relic: picked,
            kind: 'shards',
            isNew: false,
            dustGained,
            shardsGained: outcome.shardCount,
          });
        } else {
          nextShards[picked.id] = (nextShards[picked.id] ?? 0) + outcome.shardCount;
          totalShardsGained += outcome.shardCount;
          items.push({
            id: `relpull_${baseStamp}_${i}_${Math.floor(Math.random() * 999)}`,
            relic: picked,
            kind: 'shards',
            isNew: false,
            dustGained: 0,
            shardsGained: outcome.shardCount,
          });
        }
      }
    }

    setState((prev) => ({
      ...prev,
      gold: prev.gold - goldCost,
      fortuneKeys: useKeys ? Math.max(0, (prev.fortuneKeys ?? 0) - count) : prev.fortuneKeys,
      relics: nextRelics,
      relicStars: nextStars,
      relicShards: nextShards,
      equippedRelics: nextEquipped,
      relicSlotLevels: norm.relicSlotLevels,
      relicResonanceFloor: norm.relicResonanceFloor,
      relicDust: nextDust,
      relicPulls: nextPulls,
      relicPityEpic: pityEpic,
      relicPityLegendary: pityLegendary,
      relicPityMythic: pityMythic,
      dailyFreeRelicDay: isFreeDaily ? todayKey : prev.dailyFreeRelicDay,
    }));

    const anyWholeMythic = items.some((it) => it.kind === 'whole' && it.relic.rarity === 'mythic');
    const anyWholeLeg = items.some((it) => it.kind === 'whole' && it.relic.rarity === 'legendary');
    if (anyWholeMythic) {
      const mythicItem = items.find((it) => it.kind === 'whole' && it.relic.rarity === 'mythic');
      showToast(`MYTHIC WHOLE RELIC! ${mythicItem?.relic.name ?? 'Mythic'}!`);
    } else if (anyWholeLeg) {
      showToast('Whole Legendary Relic Summoned!');
    }

    return {
      vaultId,
      items,
      totalDustGained,
      totalShardsGained,
      newCount,
      dupeCount,
      bestRarity,
    };
  };

  const handleAssembleRelicWithShards = (relicId: string) => {
    const relic = RELIC_BY_ID[relicId];
    if (!relic) return;
    if (!isPrologueCleared(state)) {
      showToast('Break the Siege of Valenport first!');
      return;
    }
    if (relic.continentId === 'earth' && !hasTerravoraUnlocked(state)) {
      showToast('Shatter the Eastern Storm-Wall first!');
      return;
    }
    if (
      relic.continentId === 'air' &&
      !state.reclaimedContinents?.includes('earth') &&
      state.currentContinentId !== 'air' &&
      !state.liberatedNodes?.includes('earth_harbinger') &&
      !state.liberatedNodes?.includes('split_mesa_crag')
    ) {
      showToast('Reclaim Terravora first!');
      return;
    }
    if ((state.relics?.[relicId] ?? 0) > 0) {
      showToast(`${relic.name} is already unlocked!`);
      return;
    }
    const cost = RELIC_SHARD_ASSEMBLY_COST[relic.rarity];
    const have = state.relicShards?.[relicId] ?? 0;
    if (have < cost) {
      showToast(`Need ${cost} Shards (${have}/${cost})`);
      return;
    }
    sound.playUpgrade();
    const unlockedSlots = getUnlockedRelicSlotCount(state);
    setState((prev) => {
      const norm = normalizeRelicLoadoutState(prev);
      const nextEquipped = [...norm.equippedRelics];
      const emptyIdx = nextEquipped.findIndex((s, idx) => idx < unlockedSlots && !s);
      if (emptyIdx >= 0) nextEquipped[emptyIdx] = relicId;
      const curShards = prev.relicShards?.[relicId] ?? 0;
      return {
        ...prev,
        relicShards: {
          ...(prev.relicShards ?? {}),
          [relicId]: Math.max(0, curShards - cost),
        },
        relics: {
          ...norm.relics,
          [relicId]: 1,
        },
        relicStars: {
          ...norm.relicStars,
          [relicId]: norm.relicStars[relicId] ?? 0,
        },
        equippedRelics: nextEquipped,
        relicSlotLevels: norm.relicSlotLevels,
        relicResonanceFloor: norm.relicResonanceFloor,
      };
    });
    showToast(`Assembled Whole Relic: ${relic.name}!`);
  };

  const handleCraftRelicWithDust = (relicId: string) => {
    const relic = RELIC_BY_ID[relicId];
    if (!relic) return;
    if (!isPrologueCleared(state)) {
      showToast('Break the Siege of Valenport first!');
      return;
    }
    if (relic.continentId === 'earth' && !hasTerravoraUnlocked(state)) {
      showToast('Shatter the Eastern Storm-Wall first!');
      return;
    }
    if (
      relic.continentId === 'air' &&
      !state.reclaimedContinents?.includes('earth') &&
      state.currentContinentId !== 'air' &&
      !state.liberatedNodes?.includes('earth_harbinger') &&
      !state.liberatedNodes?.includes('split_mesa_crag')
    ) {
      showToast('Reclaim Terravora first!');
      return;
    }
    const owned = (state.relics?.[relicId] ?? 0) > 0;
    if (owned) {
      showToast(`${relic.name} is already unlocked! Upgrade Loadout Slots or Star Ascend it.`);
      return;
    }
    const cost = RELIC_CRAFT_DUST_COST[relic.rarity];
    if ((state.relicDust ?? 0) < cost) {
      showToast(`Need ${cost} Relic Dust!`);
      return;
    }
    sound.playUpgrade();
    const unlockedSlots = getUnlockedRelicSlotCount(state);
    setState((prev) => {
      const norm = normalizeRelicLoadoutState(prev);
      const nextEquipped = [...norm.equippedRelics];
      const emptyIdx = nextEquipped.findIndex((s, idx) => idx < unlockedSlots && !s);
      if (emptyIdx >= 0) nextEquipped[emptyIdx] = relicId;
      return {
        ...prev,
        relicDust: Math.max(0, (prev.relicDust ?? 0) - cost),
        relics: {
          ...norm.relics,
          [relicId]: 1,
        },
        relicStars: {
          ...norm.relicStars,
          [relicId]: norm.relicStars[relicId] ?? 0,
        },
        equippedRelics: nextEquipped,
        relicSlotLevels: norm.relicSlotLevels,
        relicResonanceFloor: norm.relicResonanceFloor,
      };
    });
    showToast(`Forged & Unlocked ${relic.name}!`);
  };

  const handleAscendRelicStar = (relicId: string) => {
    const relic = RELIC_BY_ID[relicId];
    if (!relic) return;
    if ((state.relics?.[relicId] ?? 0) <= 0) {
      showToast(`Unlock ${relic.name} before ascending its Stars!`);
      return;
    }
    const norm = normalizeRelicLoadoutState(state);
    const curStars = norm.relicStars[relicId] ?? 0;
    if (curStars >= MAX_RELIC_STARS) {
      showToast(`${relic.name} is already at ${MAX_RELIC_STARS}★ MAX!`);
      return;
    }
    const cost = getRelicStarUpgradeShardCost(relic.rarity, curStars, relic.act);
    const have = state.relicShards?.[relicId] ?? 0;
    if (!cost || have < cost) {
      showToast(`Need ${cost ?? 0} ${relic.name} Shards (${have}/${cost ?? 0})`);
      return;
    }
    sound.playUpgrade();
    const nextStar = curStars + 1;
    setState((prev) => {
      const prevNorm = normalizeRelicLoadoutState(prev);
      const prevStar = prevNorm.relicStars[relicId] ?? 0;
      if (prevStar >= MAX_RELIC_STARS) return prev;
      const stepCost = getRelicStarUpgradeShardCost(relic.rarity, prevStar, relic.act);
      const prevHave = prev.relicShards?.[relicId] ?? 0;
      if (!stepCost || prevHave < stepCost) return prev;
      return {
        ...prev,
        relicShards: {
          ...(prev.relicShards ?? {}),
          [relicId]: Math.max(0, prevHave - stepCost),
        },
        relicStars: {
          ...prevNorm.relicStars,
          [relicId]: prevStar + 1,
        },
      };
    });
    showToast(`${relic.name} ascended to ★${nextStar}!`);
  };

  const handleEquipRelicSlot = (slotIndex: number, relicId: string | null) => {
    const unlockedSlots = getUnlockedRelicSlotCount(state);
    if (slotIndex < 0 || slotIndex >= unlockedSlots) return;
    if (relicId !== null) {
      const relic = RELIC_BY_ID[relicId];
      if (!relic || (state.relics?.[relicId] ?? 0) <= 0) {
        showToast('Unlock this Relic before slotting it!');
        return;
      }
    }
    sound.playClick();
    setState((prev) => {
      const norm = normalizeRelicLoadoutState(prev);
      const nextEquipped = [...norm.equippedRelics];
      const currentAtTarget = nextEquipped[slotIndex] ?? null;
      if (relicId !== null) {
        const existingIdx = nextEquipped.indexOf(relicId);
        if (existingIdx >= 0 && existingIdx !== slotIndex) {
          nextEquipped[existingIdx] = currentAtTarget;
        }
      }
      nextEquipped[slotIndex] = relicId;
      return {
        ...prev,
        equippedRelics: nextEquipped,
        relicSlotLevels: norm.relicSlotLevels,
        relicResonanceFloor: norm.relicResonanceFloor,
      };
    });
  };

  const handleUpgradeRelicSlot = (slotIndex: number) => {
    const unlockedSlots = getUnlockedRelicSlotCount(state);
    const maxSlotLv = getMaxRelicSlotLevel(state);
    if (slotIndex < 0 || slotIndex >= unlockedSlots) return;

    const norm = normalizeRelicLoadoutState(state);
    const curLv = norm.relicSlotLevels[slotIndex] ?? 1;
    if (curLv >= maxSlotLv) {
      showToast(`Slot ${slotIndex + 1} is already at Regional Cap Lv.${maxSlotLv}!`);
      return;
    }
    const cost = getRelicSlotUpgradeCost(curLv);
    if (!cost) return;
    if ((state.relicDust ?? 0) < cost.dust) {
      showToast(`Need ${cost.dust} Relic Dust!`);
      return;
    }
    if (state.gold < cost.gold) {
      showToast(`Need ${cost.gold.toLocaleString()} Gold!`);
      return;
    }

    sound.playUpgrade();
    const nextSlotLevels = [...norm.relicSlotLevels];
    nextSlotLevels[slotIndex] = curLv + 1;
    const minActiveLv =
      unlockedSlots > 0
        ? Math.min(...nextSlotLevels.slice(0, unlockedSlots))
        : norm.relicResonanceFloor;
    const nextFloor = Math.max(norm.relicResonanceFloor, minActiveLv);
    const resonanceUp = nextFloor > norm.resonanceLevel;

    setState((prev) => ({
      ...prev,
      gold: prev.gold - cost.gold,
      relicDust: Math.max(0, (prev.relicDust ?? 0) - cost.dust),
      equippedRelics: norm.equippedRelics,
      relicSlotLevels: nextSlotLevels,
      relicResonanceFloor: nextFloor,
    }));

    showToast(
      resonanceUp
        ? `Slot ${slotIndex + 1} Lv.${curLv + 1} · Resonance Lv.${nextFloor} Activated!`
        : `Relic Slot ${slotIndex + 1} upgraded to Lv.${curLv + 1}!`
    );
  };

  const handleOpenFortuneChest = (
    count: 1 | 10,
    tierId: FortuneChestTierId = 'pelagos',
    payMode?: 'gold' | 'keys'
  ): FortuneChestResult[] | null => {
    if (!isPrologueCleared(state)) {
      showToast('Break the Siege of Valenport first!');
      return null;
    }
    const terraOpen = hasTerravoraUnlocked(state);
    const airOpen = hasAetherisUnlocked(state);
    if (tierId === 'terravora' && !terraOpen) {
      showToast('Unlock Act II (Terravora) to open the Terravora Vault Chest!');
      return null;
    }
    if (tierId === 'aetheris' && !airOpen) {
      showToast('Unlock Act III (Aetheris) to open the Aetheris Sovereign Chest!');
      return null;
    }

    const tierCfg = FORTUNE_CHEST_TIERS[tierId];
    const keyCost = count === 10 ? tierCfg.keyCostTen : tierCfg.keyCostSingle;
    const goldCost = count === 10 ? tierCfg.tenGold : tierCfg.singleGold;
    const preferKeys = (payMode ?? (state.gachaPayWithKeys ? 'keys' : 'gold')) === 'keys';
    const useKeys = preferKeys && (state.fortuneKeys ?? 0) >= keyCost;
    if (preferKeys && !useKeys) {
      showToast(`Need ${keyCost} Fortune Key${keyCost > 1 ? 's' : ''} (switch to Gold to pay with Gold)`);
      return null;
    }
    if (!useKeys && state.gold < goldCost) {
      showToast(`Need ${goldCost.toLocaleString()} Gold or ${keyCost} Keys`);
      return null;
    }
    sound.playUpgrade();

    const gearSlots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
    const targetLvHint =
      tierId === 'aetheris'
        ? Math.min(105, Math.max(80, state.level))
        : tierId === 'terravora'
        ? Math.min(75, Math.max(35, state.level))
        : Math.min(30, Math.max(10, state.level));
    const norm = normalizeRelicLoadoutState(state);
    const nextRelics = { ...norm.relics };
    const nextShards: Record<string, number> = { ...(state.relicShards ?? {}) };
    const nextEquipped = [...norm.equippedRelics];
    const nextGemBag: Record<string, number> = { ...(state.gemBag ?? {}) };
    let relicDustGain = 0;

    // Strict Act-locked relic pools per chest tier
    const tierContinent = tierId === 'aetheris' ? 'air' : tierId === 'terravora' ? 'earth' : 'water';
    const chestRelicPool = ALL_RELICS.filter((r) => r.continentId === tierContinent);
    const gainedGear: GearItem[] = [];
    const results: FortuneChestResult[] = [];
    let oreGain = 0;
    let refinedGain = 0;
    let astralGain = 0;
    let prismGain = 0;
    let dewGain = 0;
    let shardGain = 0;
    let essenceGain = 0;
    let sealGain = 0;
    let keyGain = 0;
    let tokenGain = 0;
    let nextPulls = state.fortuneChestPulls ?? 0;
    let nextXp = state.fortuneChestXp ?? 0;
    let nextLevel = state.fortuneChestLevel ?? 1;
    let patronageKeys = 0;
    let levelUps = 0;
    const baseStamp = Date.now();

    for (let i = 0; i < count; i++) {
      nextPulls += 1;
      nextXp += 1;
      while (nextXp >= FORTUNE_CHEST_XP_PER_LEVEL) {
        nextXp -= FORTUNE_CHEST_XP_PER_LEVEL;
        nextLevel += 1;
        patronageKeys += 1;
        levelUps += 1;
      }

      const isJackpot = nextPulls % tierCfg.jackpotInterval === 0;
      const id = `chest_${tierId}_${baseStamp}_${i}_${Math.floor(Math.random() * 999)}`;
      const r = Math.random();

      // Ultra-rare SECRET Ancient hit (Act III only — 0.03%)
      if (tierId === 'aetheris' && r < 0.0003) {
        const mythicRelics = chestRelicPool.filter((rel) => rel.rarity === 'mythic');
        const pick = mythicRelics[Math.floor(Math.random() * mythicRelics.length)] ?? chestRelicPool[0];
        if (pick) {
          nextShards[pick.id] = (nextShards[pick.id] ?? 0) + 35;
        }
        prismGain += 12;
        tokenGain += 10;
        const gemId = ACT3_DROP_GEM_IDS[Math.floor(Math.random() * ACT3_DROP_GEM_IDS.length)];
        const gemTok = formatGemToken(gemId, 0);
        nextGemBag[gemTok] = (nextGemBag[gemTok] ?? 0) + 2;
        results.push({
          id,
          rarity: 'secret',
          title: `SECRET! Sovereign Cache`,
          subLabel: `${pick ? `${pick.name} +35 Shards · ` : ''}+12 Prisms · +10 Tokens · +2 Gems`,
          relicId: pick?.id,
          isJackpot: true,
          isSecret: true,
        });
        continue;
      }

      // Rare Chase Hit per Act tier
      const chaseChance = tierId === 'aetheris' ? 0.0015 : tierId === 'terravora' ? 0.0035 : 0.008;
      if (r < chaseChance || isJackpot) {
        if (tierId === 'aetheris') {
          const highRelics = chestRelicPool.filter((rel) => rel.rarity === 'legendary' || rel.rarity === 'mythic');
          const pick = highRelics[Math.floor(Math.random() * highRelics.length)] ?? chestRelicPool[0];
          const isMyth = !isJackpot || Math.random() < 0.35;
          if (pick && isMyth) {
            const amt = isJackpot ? 10 : 18;
            nextShards[pick.id] = (nextShards[pick.id] ?? 0) + amt;
            prismGain += isJackpot ? 2 : 5;
            results.push({
              id,
              rarity: 'mythic',
              title: `${pick.name} (+${amt} Shards)`,
              subLabel: `${isJackpot ? 'Pity Jackpot' : 'MYTHIC CHASE'} · +${isJackpot ? 2 : 5} Abyssal Prisms`,
              relicId: pick.id,
              isJackpot: true,
            });
          } else {
            const gId = ACT3_DROP_GEM_IDS[Math.floor(Math.random() * ACT3_DROP_GEM_IDS.length)];
            const tok = formatGemToken(gId, 0);
            nextGemBag[tok] = (nextGemBag[tok] ?? 0) + 1;
            prismGain += 3;
            tokenGain += 3;
            results.push({
              id,
              rarity: 'legendary',
              title: `Weapon Gem + 3 Prisms + 3 Tokens`,
              subLabel: `Aetheris Jackpot Cache`,
              resourceKind: 'abyssalPrism',
              isJackpot: true,
            });
          }
          continue;
        }
        if (tierId === 'terravora') {
          const highRelics = chestRelicPool.filter((rel) => rel.rarity === 'legendary' || rel.rarity === 'mythic');
          const pick = highRelics[Math.floor(Math.random() * highRelics.length)] ?? chestRelicPool[0];
          if (pick && Math.random() < 0.55) {
            const amt = isJackpot ? 10 : 16;
            nextShards[pick.id] = (nextShards[pick.id] ?? 0) + amt;
            results.push({
              id,
              rarity: pick.rarity === 'mythic' ? 'mythic' : 'legendary',
              title: `${pick.name} (+${amt} Shards)`,
              subLabel: `${isJackpot ? 'Vault Jackpot' : 'MYTHIC CHASE'} · Terravora Relic`,
              relicId: pick.id,
              isJackpot: true,
            });
          } else {
            const slot = gearSlots[Math.floor(Math.random() * gearSlots.length)];
            const gRar: Rarity = !isJackpot || Math.random() < 0.25 ? 'mythic' : 'legendary';
            const item = createGearItem(slot, gRar, 1, state.heroClass, 2, targetLvHint);
            gainedGear.push(item);
            results.push({
              id,
              rarity: gRar === 'mythic' ? 'mythic' : 'legendary',
              title: item.name,
              subLabel: `T2 ${RARITY_CONFIG[gRar].label} · Lv.${item.gearLevel ?? targetLvHint}`,
              gearItem: item,
              isJackpot: true,
            });
          }
          continue;
        }
        // Act I Pelagos Chase / Jackpot
        const highRelics = chestRelicPool.filter((rel) => rel.rarity === 'epic' || rel.rarity === 'legendary');
        const pick = highRelics[Math.floor(Math.random() * highRelics.length)] ?? chestRelicPool[0];
        if (pick && Math.random() < 0.55) {
          const amt = isJackpot ? 8 : 14;
          nextShards[pick.id] = (nextShards[pick.id] ?? 0) + amt;
          results.push({
            id,
            rarity: pick.rarity === 'legendary' ? 'legendary' : 'relic',
            title: `${pick.name} (+${amt} Shards)`,
            subLabel: `${isJackpot ? 'Harbor Jackpot' : 'LEGENDARY CHASE'} · Pelagos Relic`,
            relicId: pick.id,
            isJackpot: true,
          });
        } else {
          const slot = gearSlots[Math.floor(Math.random() * gearSlots.length)];
          const gRar: Rarity = !isJackpot || Math.random() < 0.25 ? 'legendary' : 'epic';
          const item = createGearItem(slot, gRar, 1, state.heroClass, 1, targetLvHint);
          gainedGear.push(item);
          results.push({
            id,
            rarity: gRar === 'legendary' ? 'legendary' : 'epic',
            title: item.name,
            subLabel: `T1 ${RARITY_CONFIG[gRar].label} · Lv.${item.gearLevel ?? targetLvHint}`,
            gearItem: item,
            isJackpot: true,
          });
        }
        continue;
      }

      // Standard weighted roll per Act tier
      const roll = Math.random();
      if (roll < 0.14 && chestRelicPool.length > 0) {
        const pickedRelic = chestRelicPool[Math.floor(Math.random() * chestRelicPool.length)];
        const alreadyOwned = (nextRelics[pickedRelic.id] ?? 0) > 0;
        const curStars = norm.relicStars[pickedRelic.id] ?? 0;
        const shardCount =
          tierId === 'aetheris'
            ? 6 + Math.floor(Math.random() * 5)
            : tierId === 'terravora'
            ? 4 + Math.floor(Math.random() * 4)
            : 3 + Math.floor(Math.random() * 3);
        if (!alreadyOwned || curStars < MAX_RELIC_STARS) {
          nextShards[pickedRelic.id] = (nextShards[pickedRelic.id] ?? 0) + shardCount;
          const targetShards = alreadyOwned
            ? getRelicStarUpgradeShardCost(pickedRelic.rarity, curStars, pickedRelic.act) ??
              RELIC_SHARD_ASSEMBLY_COST[pickedRelic.rarity]
            : RELIC_SHARD_ASSEMBLY_COST[pickedRelic.rarity];
          results.push({
            id,
            rarity: pickedRelic.rarity === 'mythic' ? 'mythic' : pickedRelic.rarity === 'legendary' ? 'legendary' : 'relic',
            title: `${pickedRelic.name} (+${shardCount} Shards)`,
            subLabel: `Relic Shards · ${nextShards[pickedRelic.id]}/${targetShards}`,
            relicId: pickedRelic.id,
          });
        } else {
          const dustAmt = Math.max(6, Math.round(RELIC_MAX_DUPE_DUST[pickedRelic.rarity] / 4));
          relicDustGain += dustAmt;
          results.push({
            id,
            rarity: 'relic',
            title: `${pickedRelic.name} (+${dustAmt} Dust)`,
            subLabel: '5★ Max Relic Shards → Relic Dust',
            relicId: pickedRelic.id,
          });
        }
      } else if (roll < 0.28) {
        // Gear / Act III Weapon Gem & Shards
        if (tierId === 'aetheris') {
          if (Math.random() < 0.28) {
            const gId = ACT3_DROP_GEM_IDS[Math.floor(Math.random() * ACT3_DROP_GEM_IDS.length)];
            const tok = formatGemToken(gId, 0);
            nextGemBag[tok] = (nextGemBag[tok] ?? 0) + 1;
            results.push({
              id,
              rarity: 'epic',
              title: `+1 Weapon Gem`,
              subLabel: `${gId.replace('_', ' ')} (+0)`,
            });
          } else {
            const amt = 3 + Math.floor(Math.random() * 4);
            prismGain += 1;
            shardGain += amt * 25;
            results.push({
              id,
              rarity: 'epic',
              title: `+1 Abyssal Prism · +${amt * 25} Star Shards`,
              subLabel: 'Aetheris Forging Cache',
              resourceKind: 'abyssalPrism',
            });
          }
        } else {
          const slot = gearSlots[Math.floor(Math.random() * gearSlots.length)];
          const gr = Math.random();
          const gearTier = tierId === 'terravora' ? 2 : 1;
          const gearRarity: Rarity =
            tierId === 'terravora'
              ? gr < 0.14
                ? 'legendary'
                : gr < 0.48
                ? 'epic'
                : 'rare'
              : gr < 0.12
              ? 'epic'
              : gr < 0.48
              ? 'rare'
              : 'uncommon';
          const item = createGearItem(slot, gearRarity, 1, state.heroClass, gearTier, targetLvHint);
          gainedGear.push(item);
          results.push({
            id,
            rarity: gearRarity === 'legendary' ? 'legendary' : gearRarity === 'epic' ? 'epic' : gearRarity === 'rare' ? 'rare' : 'uncommon',
            title: item.name,
            subLabel: `T${gearTier} ${RARITY_CONFIG[gearRarity].label} · Lv.${item.gearLevel ?? targetLvHint}`,
            gearItem: item,
          });
        }
      } else if (roll < 0.44) {
        // Trait Tokens (primary Roblox-style trait rolling fuel!)
        const amt = tierId === 'aetheris' ? 2 + Math.floor(Math.random() * 3) : tierId === 'terravora' ? 1 + Math.floor(Math.random() * 2) : 1;
        tokenGain += amt;
        results.push({
          id,
          rarity: tierId === 'aetheris' ? 'epic' : 'rare',
          title: `+${amt} Trait Token${amt > 1 ? 's' : ''}`,
          subLabel: 'Hero & Familiar Trait Roller',
        });
      } else if (roll < 0.62) {
        if (tierId === 'aetheris' || (tierId === 'terravora' && Math.random() < 0.55)) {
          const amt = tierId === 'aetheris' ? 6 + Math.floor(Math.random() * 6) : 3 + Math.floor(Math.random() * 4);
          astralGain += amt;
          results.push({
            id,
            rarity: 'epic',
            title: `+${amt} Astral Ore`,
            subLabel: 'High-Tier Slot Forging',
            resourceKind: 'astralOre',
          });
        } else if (Math.random() < FORTUNE_CHEST_RATES.refinedOreSplitChance) {
          const amt = tierId === 'terravora' ? 4 + Math.floor(Math.random() * 4) : 2 + Math.floor(Math.random() * 3);
          refinedGain += amt;
          results.push({
            id,
            rarity: 'rare',
            title: `+${amt} Refined Ore`,
            subLabel: 'Slot Forging Material',
            resourceKind: 'refinedOre',
          });
        } else {
          const amt = 10 + Math.floor(Math.random() * 10);
          oreGain += amt;
          results.push({
            id,
            rarity: 'common',
            title: `+${amt} Iron Ore`,
            subLabel: 'Smithy Forging Ore',
            resourceKind: 'ore',
          });
        }
      } else if (roll < 0.76) {
        const amt = tierId === 'aetheris' ? 8 + Math.floor(Math.random() * 6) : tierId === 'terravora' ? 5 + Math.floor(Math.random() * 4) : 3 + Math.floor(Math.random() * 3);
        dewGain += amt;
        results.push({
          id,
          rarity: 'uncommon',
          title: `+${amt} Spirit Dew`,
          subLabel: 'Spirit Egg & Pet Trait',
          resourceKind: 'spiritDew',
        });
      } else if (roll < 0.88) {
        const amt = tierId === 'aetheris' ? 120 + Math.floor(Math.random() * 120) : tierId === 'terravora' ? 35 + Math.floor(Math.random() * 30) : 12 + Math.floor(Math.random() * 10);
        shardGain += amt;
        results.push({
          id,
          rarity: 'uncommon',
          title: `+${amt} Star Shards`,
          subLabel: 'Seal & Tree Catalyst',
          resourceKind: 'starShards',
        });
      } else if (roll < 0.95) {
        const amt = tierId === 'aetheris' ? 35 + Math.floor(Math.random() * 35) : tierId === 'terravora' ? 10 + Math.floor(Math.random() * 10) : 3 + Math.floor(Math.random() * 4);
        essenceGain += amt;
        results.push({
          id,
          rarity: 'uncommon',
          title: `+${amt} Skill Essence`,
          subLabel: 'Skill Training Material',
          resourceKind: 'skillEssence',
        });
      } else if (Math.random() < 0.55) {
        sealGain += 1;
        results.push({
          id,
          rarity: 'rare',
          title: '+1 Prayer Seal',
          subLabel: 'Altar Summon Seal',
          resourceKind: 'prayerSeals',
        });
      } else {
        const amt = tierId === 'aetheris' ? 2 : 1;
        keyGain += amt;
        results.push({
          id,
          rarity: 'rare',
          title: `+${amt} Fortune Key${amt > 1 ? 's' : ''}`,
          subLabel: 'Bonus Chest Key',
          resourceKind: 'fortuneKeys',
        });
      }
    }

    setState((prev) => {
      const gearOutcome = processIncomingGear(prev, gainedGear);
      return {
        ...prev,
        gold: useKeys ? prev.gold : prev.gold - goldCost,
        fortuneKeys: Math.max(
          0,
          (prev.fortuneKeys ?? 0) - (useKeys ? keyCost : 0) + keyGain + patronageKeys
        ),
        traitTokens: (prev.traitTokens ?? 0) + tokenGain,
        fortuneChestPulls: nextPulls,
        fortuneChestXp: nextXp,
        fortuneChestLevel: nextLevel,
        relics: nextRelics,
        relicStars: norm.relicStars,
        relicShards: nextShards,
        equippedRelics: nextEquipped,
        relicSlotLevels: norm.relicSlotLevels,
        relicResonanceFloor: norm.relicResonanceFloor,
        relicDust: (prev.relicDust ?? 0) + relicDustGain,
        gemBag: nextGemBag,
        starShards: prev.starShards + shardGain + gearOutcome.shardGain,
        skillEssence: prev.skillEssence + essenceGain,
        prayerSeals: prev.prayerSeals + sealGain,
        materials: {
          ...prev.materials,
          ore: prev.materials.ore + oreGain + gearOutcome.oreGain,
          refinedOre: prev.materials.refinedOre + refinedGain + gearOutcome.refinedOreGain,
          astralOre: (prev.materials.astralOre ?? 0) + astralGain,
          abyssalPrism: (prev.materials.abyssalPrism ?? 0) + prismGain,
          spiritDew: (prev.materials.spiritDew ?? 0) + dewGain,
        },
        inventory: gearOutcome.inventory,
        codexGear:
          gearOutcome.codexTokens.length > 0
            ? Array.from(new Set([...(prev.codexGear ?? []), ...gearOutcome.codexTokens]))
            : prev.codexGear,
      };
    });

    if (levelUps > 0) {
      showToast(`Fortune Patronage Lv.${nextLevel}! (+${levelUps} Key)`);
    }
    return results;
  };

  const handlePullLimitedBanner = (
    count: 1 | 10,
    payMode?: 'gold' | 'keys'
  ): FortuneChestResult[] | null => {
    if (!isPrologueCleared(state)) {
      showToast('Break the Siege of Valenport first!');
      return null;
    }
    const actLevel: 1 | 2 | 3 = hasAetherisUnlocked(state)
      ? 3
      : hasTerravoraUnlocked(state)
      ? 2
      : 1;
    const banner = getActiveLimitedBanner(Date.now(), actLevel);
    const keyCost = count === 10 ? banner.tenKeys : banner.singleKeys;
    const goldCost = count === 10 ? banner.tenGold : banner.singleGold;
    const preferKeys = (payMode ?? (state.gachaPayWithKeys ? 'keys' : 'gold')) === 'keys';
    const useKeys = preferKeys && (state.fortuneKeys ?? 0) >= keyCost;
    if (preferKeys && !useKeys) {
      showToast(`Need ${keyCost} Fortune Key${keyCost > 1 ? 's' : ''} (switch to Gold to pay with Gold)`);
      return null;
    }
    if (!useKeys && state.gold < goldCost) {
      showToast(`Need ${goldCost.toLocaleString()} Gold or ${keyCost} Keys`);
      return null;
    }
    sound.playUpgrade();

    const norm = normalizeRelicLoadoutState(state);
    const nextShards: Record<string, number> = { ...(state.relicShards ?? {}) };
    const nextGemBag: Record<string, number> = { ...(state.gemBag ?? {}) };
    const tierContinent = actLevel === 3 ? 'air' : actLevel === 2 ? 'earth' : 'water';
    const actRelics = ALL_RELICS.filter((r) => r.continentId === tierContinent);
    const results: FortuneChestResult[] = [];
    let nextPulls = state.limitedBannerPulls ?? 0;
    let nextPity = state.limitedBannerPity ?? 0;
    let tokenGain = 0;
    let prismGain = 0;
    let astralGain = 0;
    let dewGain = 0;
    let shardGain = 0;
    let essenceGain = 0;
    const baseStamp = Date.now();

    for (let i = 0; i < count; i++) {
      nextPulls += 1;
      nextPity += 1;
      const hitFeatured =
        nextPity >= LIMITED_BANNER_PITY_CAP || Math.random() * 100 < banner.featuredChancePct;
      const id = `lim_${banner.id}_${baseStamp}_${i}_${Math.floor(Math.random() * 999)}`;

      if (hitFeatured) {
        const wasPity = nextPity >= LIMITED_BANNER_PITY_CAP;
        nextPity = 0;
        if (banner.rewardKind === 'trait_tokens') {
          const amt = actLevel === 3 ? 10 + Math.floor(Math.random() * 7) : 5 + Math.floor(Math.random() * 5);
          tokenGain += amt;
          results.push({
            id,
            rarity: 'mythic',
            title: `FEATURED: +${amt} Trait Tokens`,
            subLabel: `${wasPity ? '40-Pull Guarantee' : 'Rate-Up Hit!'} · ${banner.title}`,
            isFeatured: true,
            isJackpot: true,
          });
        } else if (banner.rewardKind === 'prism_cache') {
          const amt = 6 + Math.floor(Math.random() * 7);
          prismGain += amt;
          results.push({
            id,
            rarity: 'mythic',
            title: `FEATURED: +${amt} Abyssal Prisms`,
            subLabel: `${wasPity ? '40-Pull Guarantee' : 'Rate-Up Hit!'} · ${banner.title}`,
            resourceKind: 'abyssalPrism',
            isFeatured: true,
            isJackpot: true,
          });
        } else if (banner.rewardKind === 'gem_cache') {
          const amt = 2 + Math.floor(Math.random() * 2);
          for (let g = 0; g < amt; g++) {
            const gId = ACT3_DROP_GEM_IDS[Math.floor(Math.random() * ACT3_DROP_GEM_IDS.length)];
            const tok = formatGemToken(gId, 0);
            nextGemBag[tok] = (nextGemBag[tok] ?? 0) + 1;
          }
          const relPick = actRelics[Math.floor(Math.random() * actRelics.length)];
          if (relPick) nextShards[relPick.id] = (nextShards[relPick.id] ?? 0) + 10;
          results.push({
            id,
            rarity: 'mythic',
            title: `FEATURED: +${amt} Weapon Gems${relPick ? ' + Relic Shards' : ''}`,
            subLabel: `${wasPity ? '40-Pull Guarantee' : 'Rate-Up Hit!'} · ${banner.title}`,
            relicId: relPick?.id,
            isFeatured: true,
            isJackpot: true,
          });
        } else if (banner.rewardKind === 'astral_cache') {
          const amt = 18 + Math.floor(Math.random() * 13);
          astralGain += amt;
          tokenGain += 6;
          results.push({
            id,
            rarity: 'legendary',
            title: `FEATURED: +${amt} Astral Ore · +6 Tokens`,
            subLabel: `${wasPity ? '40-Pull Guarantee' : 'Rate-Up Hit!'} · ${banner.title}`,
            resourceKind: 'astralOre',
            isFeatured: true,
            isJackpot: true,
          });
        } else {
          const pool = actRelics.filter((r) => r.rarity === 'epic' || r.rarity === 'legendary' || r.rarity === 'mythic');
          const pick = pool[Math.floor(Math.random() * pool.length)] ?? actRelics[0];
          const amt = actLevel === 1 ? 12 + Math.floor(Math.random() * 9) : 14 + Math.floor(Math.random() * 9);
          if (pick) nextShards[pick.id] = (nextShards[pick.id] ?? 0) + amt;
          results.push({
            id,
            rarity: pick?.rarity === 'mythic' ? 'mythic' : 'legendary',
            title: `FEATURED: ${pick?.name ?? 'Relic'} (+${amt} Shards)`,
            subLabel: `${wasPity ? '40-Pull Guarantee' : 'Rate-Up Hit!'} · ${banner.title}`,
            relicId: pick?.id,
            isFeatured: true,
            isJackpot: true,
          });
        }
        continue;
      }

      // Non-featured consolation drops (scaled to Act)
      const r = Math.random();
      if (r < 0.28) {
        const amt = actLevel === 3 ? 2 : 1;
        tokenGain += amt;
        results.push({
          id,
          rarity: 'rare',
          title: `+${amt} Trait Token${amt > 1 ? 's' : ''}`,
          subLabel: 'Limited Banner Bonus',
        });
      } else if (r < 0.56) {
        const amt = actLevel === 3 ? 10 : actLevel === 2 ? 6 : 4;
        dewGain += amt;
        results.push({
          id,
          rarity: 'uncommon',
          title: `+${amt} Spirit Dew`,
          subLabel: 'Limited Banner Supply',
          resourceKind: 'spiritDew',
        });
      } else if (r < 0.8) {
        const amt = actLevel === 3 ? 160 : actLevel === 2 ? 45 : 15;
        shardGain += amt;
        results.push({
          id,
          rarity: 'uncommon',
          title: `+${amt} Star Shards`,
          subLabel: 'Banner Catalyst',
          resourceKind: 'starShards',
        });
      } else {
        const amt = actLevel === 3 ? 45 : actLevel === 2 ? 12 : 4;
        essenceGain += amt;
        results.push({
          id,
          rarity: 'uncommon',
          title: `+${amt} Skill Essence`,
          subLabel: 'Banner Essence',
          resourceKind: 'skillEssence',
        });
      }
    }

    setState((prev) => ({
      ...prev,
      gold: useKeys ? prev.gold : prev.gold - goldCost,
      fortuneKeys: Math.max(0, (prev.fortuneKeys ?? 0) - (useKeys ? keyCost : 0)),
      limitedBannerPulls: nextPulls,
      limitedBannerPity: nextPity,
      traitTokens: (prev.traitTokens ?? 0) + tokenGain,
      relicShards: nextShards,
      relicStars: norm.relicStars,
      gemBag: nextGemBag,
      starShards: prev.starShards + shardGain,
      skillEssence: prev.skillEssence + essenceGain,
      materials: {
        ...prev.materials,
        astralOre: (prev.materials.astralOre ?? 0) + astralGain,
        abyssalPrism: (prev.materials.abyssalPrism ?? 0) + prismGain,
        spiritDew: (prev.materials.spiritDew ?? 0) + dewGain,
      },
    }));

    return results;
  };

  const handleRollHeroTrait = (): RollableTraitDef | null => {
    if (!isPrologueCleared(state)) {
      showToast('Break the Siege of Valenport first!');
      return null;
    }
    const actLevel: 1 | 2 | 3 = hasAetherisUnlocked(state)
      ? 3
      : hasTerravoraUnlocked(state)
      ? 2
      : 1;
    const cost = getHeroTraitRollCost(actLevel);
    const useToken = (state.traitTokens ?? 0) >= cost.tokenCost;
    if (!useToken && state.gold < cost.gold) {
      showToast(`Need ${cost.tokenCost} Trait Token or ${cost.gold.toLocaleString()} Gold`);
      return null;
    }
    const rolled = rollTraitFromPool(
      HERO_TRAITS,
      actLevel,
      state.heroTraitPityLeg ?? 0,
      state.heroTraitPityMythic ?? 0,
      HERO_TRAIT_PITY_LEGENDARY,
      HERO_TRAIT_PITY_MYTHIC
    );
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      traitTokens: useToken ? Math.max(0, (prev.traitTokens ?? 0) - cost.tokenCost) : prev.traitTokens,
      gold: useToken ? prev.gold : Math.max(0, prev.gold - cost.gold),
      heroTraitId: rolled.trait.id,
      heroTraitPityLeg: rolled.nextPityLegendary,
      heroTraitPityMythic: rolled.nextPityMythic,
      discoveredHeroTraits: Array.from(
        new Set([...(prev.discoveredHeroTraits ?? []), rolled.trait.id])
      ),
    }));
    if (rolled.trait.tier === 'mythic' || rolled.trait.tier === 'legendary') {
      showToast(`Rolled ${rolled.trait.tier.toUpperCase()} Hero Trait: ${rolled.trait.name}!`);
    }
    return rolled.trait;
  };

  const handleRollFamiliarTrait = (familiarId: string): RollableTraitDef | null => {
    if (!isPrologueCleared(state)) {
      showToast('Break the Siege of Valenport first!');
      return null;
    }
    if ((state.ownedFamiliars[familiarId] ?? 0) <= 0) {
      showToast('Unlock this familiar first!');
      return null;
    }
    const actLevel: 1 | 2 | 3 = hasAetherisUnlocked(state)
      ? 3
      : hasTerravoraUnlocked(state)
      ? 2
      : 1;
    const cost = getFamiliarTraitRollCost(actLevel);
    const useToken = (state.traitTokens ?? 0) >= cost.tokenCost;
    if (!useToken && (state.materials.spiritDew ?? 0) < cost.dew) {
      showToast(`Need ${cost.tokenCost} Trait Token or ${cost.dew} Spirit Dew`);
      return null;
    }
    const rolled = rollTraitFromPool(
      FAMILIAR_TRAITS,
      actLevel,
      state.familiarTraitPityLeg ?? 0,
      state.familiarTraitPityMythic ?? 0,
      FAMILIAR_TRAIT_PITY_LEGENDARY,
      FAMILIAR_TRAIT_PITY_MYTHIC
    );
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      traitTokens: useToken ? Math.max(0, (prev.traitTokens ?? 0) - cost.tokenCost) : prev.traitTokens,
      materials: {
        ...prev.materials,
        spiritDew: useToken
          ? prev.materials.spiritDew
          : Math.max(0, (prev.materials.spiritDew ?? 0) - cost.dew),
      },
      familiarTraits: {
        ...(prev.familiarTraits ?? {}),
        [familiarId]: rolled.trait.id,
      },
      familiarTraitPityLeg: rolled.nextPityLegendary,
      familiarTraitPityMythic: rolled.nextPityMythic,
      discoveredFamiliarTraits: Array.from(
        new Set([...(prev.discoveredFamiliarTraits ?? []), rolled.trait.id])
      ),
    }));
    if (rolled.trait.tier === 'mythic' || rolled.trait.tier === 'legendary') {
      showToast(`Rolled ${rolled.trait.tier.toUpperCase()} Familiar Trait: ${rolled.trait.name}!`);
    }
    return rolled.trait;
  };

  const getQuestMetricValue = (st: GameState, metric: string): number => {
    if (metric === 'kills') return st.statsTracker.kills;
    if (metric === 'enhances') return st.statsTracker.enhances;
    if (metric === 'prayers') return st.statsTracker.prayers;
    if (metric === 'bosses') return st.statsTracker.bosses;
    if (metric === 'stage') return st.highestStage;
    return 0;
  };

  const handleClaimQuest = (questId: string) => {
    const activeQuests = getActiveQuests(state);
    const clicked = activeQuests.find((item) => item.id === questId);
    if (!clicked || state.claimedQuests.includes(questId)) return;
    if (getQuestMetricValue(state, clicked.metric) < clicked.target) return;

    const claimableQuests = activeQuests.filter(
      (item) =>
        !state.claimedQuests.includes(item.id) &&
        getQuestMetricValue(state, item.metric) >= item.target
    );
    if (claimableQuests.length === 0) return;

    sound.playUpgrade();
    setState((prev) => {
      const ready = getActiveQuests(prev).filter(
        (item) =>
          !prev.claimedQuests.includes(item.id) &&
          getQuestMetricValue(prev, item.metric) >= item.target
      );
      if (ready.length === 0) return prev;
      const totalGold = ready.reduce((s, item) => s + item.rewardGold, 0);
      const totalExp = ready.reduce((s, item) => s + item.rewardExp, 0);
      const totalShards = ready.reduce((s, item) => s + item.rewardShards, 0);
      const totalSeals = ready.reduce((s, item) => s + (item.rewardSeals ?? 0), 0);
      const totalEssence = ready.reduce((s, item) => s + (item.rewardEssence ?? 0), 0);
      const totalOre = ready.reduce((s, item) => s + (item.rewardOre ?? 0), 0);
      return {
        ...applyExpAndRewards(prev, totalGold, totalExp, totalShards),
        prayerSeals: prev.prayerSeals + totalSeals,
        skillEssence: prev.skillEssence + totalEssence,
        materials: {
          ...prev.materials,
          ore: prev.materials.ore + totalOre,
        },
        claimedQuests: [...prev.claimedQuests, ...ready.map((item) => item.id)],
      };
    });

    if (claimableQuests.length === 1) {
      showToast(`Claimed ${claimableQuests[0].title}`);
      return;
    }
    const sumGold = claimableQuests.reduce((s, item) => s + item.rewardGold, 0);
    const sumExp = claimableQuests.reduce((s, item) => s + item.rewardExp, 0);
    const sumShards = claimableQuests.reduce((s, item) => s + item.rewardShards, 0);
    const sumEssence = claimableQuests.reduce((s, item) => s + (item.rewardEssence ?? 0), 0);
    const sumOre = claimableQuests.reduce((s, item) => s + (item.rewardOre ?? 0), 0);
    const sumSeals = claimableQuests.reduce((s, item) => s + (item.rewardSeals ?? 0), 0);
    const items: Array<{ kind: ResourceKind; label: string }> = [
      { kind: 'gold', label: `+${formatCompact(sumGold)}` },
      { kind: 'starShards', label: `+${sumShards}` },
    ];
    if (sumEssence > 0) items.push({ kind: 'skillEssence', label: `+${sumEssence}` });
    if (sumOre > 0) items.push({ kind: 'ore', label: `+${sumOre}` });
    if (sumSeals > 0) items.push({ kind: 'prayerSeals', label: `+${sumSeals}` });
    showLootBanner(
      `Claimed ${claimableQuests.length} Quests!`,
      items,
      sumExp > 0 ? `+${formatCompact(sumExp)} EXP` : undefined
    );
  };

  const handleClaimDailyBounty = (bountyId: string) => {
    const activeBounties = getActiveDailyBounties(state);
    const b = activeBounties.find((item) => item.id === bountyId);
    if (!b) return;
    const effKey = getEffectiveDailyKey(state);
    const sameDay = state.dailyBountiesDay === effKey;
    const claimed = sameDay ? state.claimedDailyBounties ?? [] : [];
    const progressMap = sameDay ? state.dailyBountyProgress ?? {} : {};
    if (claimed.includes(bountyId) || (progressMap[b.metric] ?? 0) < b.target) return;

    const claimableBounties = activeBounties.filter(
      (item) => !claimed.includes(item.id) && (progressMap[item.metric] ?? 0) >= item.target
    );
    if (claimableBounties.length === 0) return;

    sound.playUpgrade();
    setState((prev) => {
      const curEffKey = getEffectiveDailyKey(prev);
      const curSame = prev.dailyBountiesDay === curEffKey;
      const curClaimed = curSame ? prev.claimedDailyBounties ?? [] : [];
      const curProg = curSame ? prev.dailyBountyProgress ?? {} : {};
      const ready = getActiveDailyBounties(prev).filter(
        (item) => !curClaimed.includes(item.id) && (curProg[item.metric] ?? 0) >= item.target
      );
      if (ready.length === 0) return prev;
      const totalGold = ready.reduce((s, item) => s + item.rewardGold, 0);
      const totalShards = ready.reduce((s, item) => s + item.rewardShards, 0);
      const totalEssence = ready.reduce((s, item) => s + item.rewardEssence, 0);
      const totalRerolls = ready.reduce((s, item) => s + item.rewardRerollTokens, 0);
      const updated = applyExpAndRewards(prev, totalGold, 0, totalShards);
      return {
        ...updated,
        skillEssence: updated.skillEssence + totalEssence,
        rerollTokens: (prev.rerollTokens ?? 0) + totalRerolls,
        dailyBountiesDay: curEffKey,
        dailyBountyProgress: curProg,
        claimedDailyBounties: [...curClaimed, ...ready.map((item) => item.id)],
      };
    });

    if (claimableBounties.length === 1) {
      showToast(
        `Bounty Claimed: +${b.rewardGold}G · +${b.rewardEssence} Ess · +${b.rewardRerollTokens} Cryst`
      );
      return;
    }
    const sumGold = claimableBounties.reduce((s, item) => s + item.rewardGold, 0);
    const sumShards = claimableBounties.reduce((s, item) => s + item.rewardShards, 0);
    const sumEssence = claimableBounties.reduce((s, item) => s + item.rewardEssence, 0);
    const sumRerolls = claimableBounties.reduce((s, item) => s + item.rewardRerollTokens, 0);
    const items: Array<{ kind: ResourceKind; label: string }> = [
      { kind: 'gold', label: `+${formatCompact(sumGold)}` },
      { kind: 'skillEssence', label: `+${sumEssence}` },
      { kind: 'starShards', label: `+${sumShards}` },
    ];
    if (sumRerolls > 0) items.push({ kind: 'rerollCrystal', label: `+${sumRerolls}` });
    showLootBanner(`Claimed ${claimableBounties.length} Daily Bounties!`, items);
  };

  const performDailyReset = useCallback((silent = false) => {
    setState((prev) => {
      const nextSeed = (prev.dailyRefreshSeed ?? 0) + 1;
      const nextKey = getEffectiveDailyKey({ dailyRefreshSeed: nextSeed });
      return {
        ...prev,
        dailyRefreshSeed: nextSeed,
        dailyCustomResetAt: null,
        dailyBountiesDay: nextKey,
        dailyBountyProgress: {},
        claimedDailyBounties: [],
        dailyBonusClaimedKey: null,
        dailyContractsDay: nextKey,
        dailyContractsCompleted: [],
        materialSweepsUsedToday: 0,
        dailyFreePrayerDay: '',
      };
    });
    if (!silent) {
      sound.playUpgrade();
      showToast('Daily bounties, contracts & sweeps refreshed!');
    }
  }, []);

  const handleTestResetDaily = () => performDailyReset(false);

  const handleSetDailyTestTimer = (seconds: number | null) => {
    sound.playClick();
    if (seconds === null) {
      setState((prev) => ({ ...prev, dailyCustomResetAt: null }));
      showToast('Daily reset timer returned to UTC midnight');
      return;
    }
    const target = Date.now() + seconds * 1000;
    setState((prev) => ({ ...prev, dailyCustomResetAt: target }));
    showToast(`Test daily reset scheduled in ${seconds}s`);
  };

  useEffect(() => {
    const id = window.setInterval(() => {
      const now = Date.now();
      const customTarget = state.dailyCustomResetAt;
      if (customTarget && customTarget > 0 && now >= customTarget) {
        performDailyReset(false);
        return;
      }
      const effKey = getEffectiveDailyKey(state);
      if (state.dailyBountiesDay && state.dailyBountiesDay !== effKey) {
        performDailyReset(true);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [performDailyReset, state.dailyBountiesDay, state.dailyCustomResetAt, state.dailyRefreshSeed]);

  const handleClaimDailyBonusChest = () => {
    const effKey = getEffectiveDailyKey(state);
    if (state.dailyBonusClaimedKey === effKey) return;
    const active = getActiveDailyBounties(state);
    const claimed = state.dailyBountiesDay === effKey ? state.claimedDailyBounties ?? [] : [];
    if (active.length === 0 || !active.every((b) => claimed.includes(b.id))) {
      showToast('Complete and claim all Daily Bounties first');
      return;
    }
    const reward = getDailyBonusChestReward(state);
    sound.playChestFanfare();
    setState((prev) => {
      const updated = applyExpAndRewards(prev, reward.gold, 0, reward.shards);
      return {
        ...updated,
        skillEssence: updated.skillEssence + reward.essence,
        rerollTokens: (prev.rerollTokens ?? 0) + reward.rerollTokens,
        lockTokens: (prev.lockTokens ?? 0) + reward.lockTokens,
        dailyBonusClaimedKey: effKey,
      };
    });
    const items: Array<{ kind: ResourceKind; label: string }> = [
      { kind: 'gold', label: `+${formatCompact(reward.gold)}` },
      { kind: 'skillEssence', label: `+${reward.essence}` },
      { kind: 'starShards', label: `+${reward.shards}` },
      { kind: 'rerollCrystal', label: `+${reward.rerollTokens}` },
    ];
    showLootBanner('Daily Completion Chest!', items);
  };

  const handleClaimAllDaily = () => {
    const now = Date.now();
    const today = getEffectiveDailyKey(state);
    const sameDay = state.dailyBountiesDay === today;
    const claimedBounties = sameDay ? state.claimedDailyBounties ?? [] : [];
    const prog = sameDay ? state.dailyBountyProgress ?? {} : {};
    const readyBounties = getActiveDailyBounties(state).filter(
      (b) => !claimedBounties.includes(b.id) && (prog[b.metric] ?? 0) >= b.target
    );
    const readyQuests = getActiveQuests(state).filter(
      (q) => !state.claimedQuests.includes(q.id) && getQuestMetricValue(state, q.metric) >= q.target
    );
    const wagon = getWagonIncomeSummary(state, now);
    const wagonReady =
      wagon.pendingGold >= 2 ||
      wagon.pendingExp >= 2 ||
      wagon.pendingOre > 0 ||
      wagon.pendingEssence > 0 ||
      wagon.pendingShards > 0;

    if (readyBounties.length === 0 && readyQuests.length === 0 && !wagonReady) {
      showToast('Nothing ready to sweep right now');
      return;
    }

    const totalGold =
      readyBounties.reduce((s, b) => s + b.rewardGold, 0) +
      readyQuests.reduce((s, q) => s + q.rewardGold, 0) +
      (wagonReady ? wagon.pendingGold : 0);
    const totalExp =
      readyQuests.reduce((s, q) => s + q.rewardExp, 0) +
      (wagonReady ? wagon.pendingExp : 0);
    const totalShards =
      readyBounties.reduce((s, b) => s + b.rewardShards, 0) +
      readyQuests.reduce((s, q) => s + q.rewardShards, 0) +
      (wagonReady ? wagon.pendingShards : 0);
    const totalEssence =
      readyBounties.reduce((s, b) => s + b.rewardEssence, 0) +
      readyQuests.reduce((s, q) => s + (q.rewardEssence ?? 0), 0) +
      (wagonReady ? wagon.pendingEssence : 0);
    const totalOre =
      readyQuests.reduce((s, q) => s + (q.rewardOre ?? 0), 0) +
      (wagonReady ? wagon.pendingOre : 0);
    const totalSeals = readyQuests.reduce((s, q) => s + (q.rewardSeals ?? 0), 0);
    const totalRerolls = readyBounties.reduce((s, b) => s + b.rewardRerollTokens, 0);

    sound.playUpgrade();
    setState((prev) => {
      const curSame = prev.dailyBountiesDay === today;
      const curClaimedB = curSame ? prev.claimedDailyBounties ?? [] : [];
      const curProg = curSame ? prev.dailyBountyProgress ?? {} : {};
      const bReady = getActiveDailyBounties(prev).filter(
        (b) => !curClaimedB.includes(b.id) && (curProg[b.metric] ?? 0) >= b.target
      );
      const qReady = getActiveQuests(prev).filter(
        (q) => !prev.claimedQuests.includes(q.id) && getQuestMetricValue(prev, q.metric) >= q.target
      );
      const w = getWagonIncomeSummary(prev, now);
      const wOk =
        w.pendingGold >= 2 ||
        w.pendingExp >= 2 ||
        w.pendingOre > 0 ||
        w.pendingEssence > 0 ||
        w.pendingShards > 0;
      if (bReady.length === 0 && qReady.length === 0 && !wOk) return prev;

      const addGold =
        bReady.reduce((s, b) => s + b.rewardGold, 0) +
        qReady.reduce((s, q) => s + q.rewardGold, 0) +
        (wOk ? w.pendingGold : 0);
      const addExp =
        qReady.reduce((s, q) => s + q.rewardExp, 0) + (wOk ? w.pendingExp : 0);
      const addShards =
        bReady.reduce((s, b) => s + b.rewardShards, 0) +
        qReady.reduce((s, q) => s + q.rewardShards, 0) +
        (wOk ? w.pendingShards : 0);
      const addEssence =
        bReady.reduce((s, b) => s + b.rewardEssence, 0) +
        qReady.reduce((s, q) => s + (q.rewardEssence ?? 0), 0) +
        (wOk ? w.pendingEssence : 0);
      const addOre =
        qReady.reduce((s, q) => s + (q.rewardOre ?? 0), 0) + (wOk ? w.pendingOre : 0);
      const addSeals = qReady.reduce((s, q) => s + (q.rewardSeals ?? 0), 0);
      const addRerolls = bReady.reduce((s, b) => s + b.rewardRerollTokens, 0);

      const updated = applyExpAndRewards(prev, addGold, addExp, addShards);
      return {
        ...updated,
        skillEssence: updated.skillEssence + addEssence,
        prayerSeals: updated.prayerSeals + addSeals,
        rerollTokens: (prev.rerollTokens ?? 0) + addRerolls,
        materials: {
          ...updated.materials,
          ore: updated.materials.ore + addOre,
        },
        claimedQuests: [...prev.claimedQuests, ...qReady.map((q) => q.id)],
        dailyBountiesDay: today,
        dailyBountyProgress: curProg,
        claimedDailyBounties: [...curClaimedB, ...bReady.map((b) => b.id)],
        lastIdleCollectAt: wOk ? now : prev.lastIdleCollectAt,
      };
    });

    const items: Array<{ kind: ResourceKind; label: string }> = [];
    if (totalGold > 0) items.push({ kind: 'gold', label: `+${formatCompact(totalGold)}` });
    if (totalOre > 0) items.push({ kind: 'ore', label: `+${totalOre}` });
    if (totalEssence > 0) items.push({ kind: 'skillEssence', label: `+${totalEssence}` });
    if (totalShards > 0) items.push({ kind: 'starShards', label: `+${totalShards}` });
    if (totalSeals > 0) items.push({ kind: 'prayerSeals', label: `+${totalSeals}` });
    if (totalRerolls > 0) items.push({ kind: 'rerollCrystal', label: `+${totalRerolls}` });
    const parts = [
      readyBounties.length > 0 ? `${readyBounties.length} Bounties` : null,
      readyQuests.length > 0 ? `${readyQuests.length} Quests` : null,
      wagonReady ? 'Wagon' : null,
    ].filter(Boolean);
    showLootBanner(
      `Daily Sweep (${parts.join(' · ')})`,
      items,
      totalExp > 0 ? `+${formatCompact(totalExp)} EXP` : undefined
    );
  };

  const handleClaimAct1OverflowExp = () => {
    if (!hasTerravoraUnlocked(state)) return;
    const banked = state.overflowExp ?? 0;
    if (banked <= 0) {
      showToast('No Overflow EXP banked');
      return;
    }
    const maxRankIdx = getMaxRankIndex(state);
    const currentRank = RANK_TIERS[Math.min(state.rankIndex, maxRankIdx)];
    const targetCap = Math.min(35, currentRank.cap);
    if (state.level >= targetCap) {
      showToast(
        state.level < 35
          ? 'Promote to Journeyman I first to claim Overflow EXP!'
          : 'Pelagos Overflow head-start is capped at Lv.35'
      );
      return;
    }
    const maxGrant = Math.min(banked, ACT1_OVERFLOW_CARRYOVER_EXP_CAP);
    let lv = state.level;
    let exp = state.exp;
    let spent = 0;
    let remainingBudget = maxGrant;
    while (lv < targetCap && remainingBudget > 0) {
      const needed = Math.max(1, getExpForNextLevel(lv) - exp);
      if (remainingBudget >= needed) {
        remainingBudget -= needed;
        spent += needed;
        lv += 1;
        exp = 0;
      } else {
        exp += remainingBudget;
        spent += remainingBudget;
        remainingBudget = 0;
      }
    }
    if (spent <= 0) return;
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      level: lv,
      exp,
      overflowExp: Math.max(0, (prev.overflowExp ?? 0) - spent),
    }));
    showToast(`Claimed ${spent.toLocaleString()} Pelagos Overflow EXP (Lv.${state.level} → Lv.${lv})!`);
  };

  const handleConvertOverflowExp = (kind: 'gold' | 'essence' | 'reroll') => {
    const dynMaxHeroLv = getMaxHeroLevel(state);
    if (state.level < dynMaxHeroLv) {
      showToast(`Reach Lv.${dynMaxHeroLv} first`);
      return;
    }
    const terraUnlocked = hasTerravoraUnlocked(state);
    const options = terraUnlocked ? OVERFLOW_ACT2_EXCHANGE_OPTIONS : OVERFLOW_EXCHANGE_OPTIONS;
    const opt = options.find((o) => o.id === kind);
    if (!opt) return;
    if ((state.overflowExp ?? 0) < opt.expCost) {
      showToast(`Need ${opt.expCost} Overflow EXP`);
      return;
    }
    const goldGain = terraUnlocked ? 1600 : 350;
    const essGain = terraUnlocked ? 24 : 6;
    const rerollGain = terraUnlocked ? 4 : 1;
    sound.playUpgrade();
    setState((prev) => {
      if ((prev.overflowExp ?? 0) < opt.expCost) return prev;
      return {
        ...prev,
        overflowExp: (prev.overflowExp ?? 0) - opt.expCost,
        gold: kind === 'gold' ? prev.gold + goldGain : prev.gold,
        skillEssence: kind === 'essence' ? prev.skillEssence + essGain : prev.skillEssence,
        rerollTokens: kind === 'reroll' ? (prev.rerollTokens ?? 0) + rerollGain : prev.rerollTokens ?? 0,
      };
    });
    showToast(`Exchanged ${opt.expCost} EXP -> ${opt.label}`);
  };

  const handleBrewCauldron = (brewId: CauldronBuffId) => {
    const brew = CAULDRON_BREWS.find((b) => b.id === brewId);
    if (!brew) return;
    const ingLabels: Record<string, string> = {
      gold: 'Gold',
      emberRoot: 'Ember Root',
      tideKelp: 'Tide Kelp',
      iceDew: 'Ice Dew',
      seaGlass: 'Sea-Glass',
      spiritDew: 'Spirit Dew',
      soulFruit: 'Soul Fruit',
      ochreShard: 'Ochre Shard',
      ironrootAmber: 'Ironroot Amber',
      slagQuartz: 'Slag-Quartz',
      basaltCore: 'Basalt Core',
      sunforgeRelic: 'Sunforge Relic',
    };
    for (const ing of brew.ingredients) {
      const owned =
        ing.kind === 'gold'
          ? state.gold
          : state.materials[ing.kind] ?? 0;
      if (owned < ing.amount) {
        const missing = ing.amount - owned;
        showToast(
          ing.kind === 'gold'
            ? `Need ${missing}G more (${owned}/${ing.amount})`
            : `Need ${missing} more ${ingLabels[ing.kind] ?? ing.kind} (${owned}/${ing.amount})`
        );
        return;
      }
    }
    sound.playUpgrade();
    setState((prev) => {
      let nextGold = prev.gold;
      const nextMats = { ...prev.materials };
      for (const ing of brew.ingredients) {
        if (ing.kind === 'gold') {
          nextGold = Math.max(0, nextGold - ing.amount);
        } else {
          nextMats[ing.kind] = Math.max(0, (nextMats[ing.kind] ?? 0) - ing.amount);
        }
      }
      return {
        ...prev,
        gold: nextGold,
        materials: nextMats,
        activeCauldronBuff: {
          id: brew.id,
          name: brew.name,
          battlesRemaining: brew.battles,
          atkPct: brew.atkPct,
          defPct: brew.defPct,
          maxHpPct: brew.maxHpPct,
          critRate: brew.critRate,
          lightGainPct: brew.lightGainPct,
        },
      };
    });
    showToast(`Brewed ${brew.name} (${brew.battles} victories)!`);
  };

  const handleChallengeBoss = (stage: StageDef) => {
    sound.playSkill(state.heroClass);
    const isFrostNormal = stage.id === FROSTCROWN_TRIAL_STAGE.id;
    const isFrostHard = stage.id === FROSTCROWN_HARD_STAGE.id;
    const isWoodMaterial = WOOD_DUNGEON_STAGES.some((s) => s.id === stage.id);
    const isStoneMaterial = STONE_DUNGEON_STAGES.some((s) => s.id === stage.id);

    if (isFrostNormal || isFrostHard) {
      if (activeTab === 'order') {
        setReturnDestination({ tab: 'order' });
      } else {
        setTrialsSection('gear');
        setReturnDestination({ tab: 'arena', trialsSection: 'gear' });
      }
      setTrialStage(null);
      setActiveDungeonRun({
        dungeonId: 'frostcrown',
        difficulty: isFrostHard ? 'hard' : 'normal',
        runKey: Date.now(),
      });
      setActiveTab('portal');
      return;
    }

    if (isWoodMaterial) {
      setTrialsSection('materials');
      setTrialsMaterialTab('wood');
      setReturnDestination({
        tab: 'arena',
        trialsSection: 'materials',
        materialTab: 'wood',
      });
    } else if (isStoneMaterial) {
      setTrialsSection('materials');
      setTrialsMaterialTab('stone');
      setReturnDestination({
        tab: 'arena',
        trialsSection: 'materials',
        materialTab: 'stone',
      });
    } else {
      setTrialsSection('bosses');
      setReturnDestination({ tab: 'arena', trialsSection: 'bosses' });
    }

    setActiveDungeonRun(null);
    setTrialStage(stage);
    setActiveTab('portal');
  };

  const handleTravelToContinent = (continentId: string) => {
    setState((prev) => ({ ...prev, currentContinentId: continentId }));
  };

  const handleBattleContinent = (continent: ContinentDef) => {
    sound.playSkill(state.heroClass);
    if (continent.id === 'water') {
      triggerStoryBeat('act1_thalassa_pre');
    } else if (continent.id === 'air') {
      triggerStoryBeat('act3_ch4_zephyria_pre');
    }
    const originTab: NavTab =
      activeTab === 'portal' ? (returnDestRef.current?.tab ?? 'map') : activeTab;
    setReturnDestination({
      tab: originTab,
      trialsSection: originTab === 'arena' ? 'directory' : undefined,
      focusedTownId: continent.id === 'air' ? 'fallen_aether_crown' : undefined,
    });
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: continent.id }));
    const cp = continent.recommendedCp;
    const isChaos = continent.id === 'chaos';
    const isAir = continent.id === 'air';
    const terraHarbingerRoster =
      continent.id === 'earth' ? getTerravoraStoryRoster('earth_harbinger') : undefined;
    const airHarbingerRoster = isAir
      ? getAetherisStoryRoster('fallen_aether_crown')
      : undefined;
    const activeHarbingerRoster = terraHarbingerRoster ?? airHarbingerRoster;
    const enemyLevel = continent.enemyLevel ?? inferEnemyLevelFromPower(cp);
    const bossTier = activeHarbingerRoster?.bossTier ?? (isChaos ? 'overlord' : 'continent_boss');
    const bossStats = getEnemyStatsForEncounter(enemyLevel, cp, 'regular');
    const stageElement = isChaos
      ? 'Chaos'
      : continent.element === 'Earth'
      ? 'Earth'
      : continent.element === 'Air'
      ? 'Air'
      : 'Water';
    setTrialStage({
      id: 99,
      code: isAir ? 'III-FIN' : continent.name.slice(0, 4).toUpperCase(),
      name: isAir ? 'Crown of Zephyria' : `${continent.name} Finale`,
      chapterTitle: isAir ? 'Act III · Crown of Zephyria' : `${continent.name} Finale`,
      biome: continent.biome,
      element: stageElement,
      enemyLevel,
      allowExceedActCap: isChaos || isAir,
      recommendedCp: cp,
      enemyName: activeHarbingerRoster
        ? activeHarbingerRoster.enemyName
        : isChaos
        ? 'Chaos-Rift Vanguard'
        : continent.id === 'earth'
        ? 'Basalt Pillar-Guard'
        : isAir
        ? 'Gale-Choir Wraith'
        : 'Reef Sea-Drake',
      enemyElement: activeHarbingerRoster?.enemyElement ?? (isAir ? 'Air' : undefined),
      enemyArchetype: activeHarbingerRoster?.enemyArchetype ?? (isAir ? 'corsair' : undefined),
      enemyAltName: activeHarbingerRoster?.enemyAltName ?? (isAir ? 'Tempest Sky-Seraph' : undefined),
      enemyAltElement: activeHarbingerRoster?.enemyAltElement ?? (isAir ? 'Light' : undefined),
      enemyAltArchetype: activeHarbingerRoster?.enemyAltArchetype ?? (isAir ? 'sentinel' : undefined),
      eliteName: activeHarbingerRoster?.eliteName ?? (isAir ? 'Aetheris Storm-Warden' : undefined),
      eliteElement: activeHarbingerRoster?.eliteElement ?? (isAir ? 'Air' : undefined),
      eliteArchetype: activeHarbingerRoster?.eliteArchetype ?? (isAir ? 'sentinel' : undefined),
      eliteAltName: activeHarbingerRoster?.eliteAltName,
      eliteAltElement: activeHarbingerRoster?.eliteAltElement,
      eliteAltArchetype: activeHarbingerRoster?.eliteAltArchetype,
      minibossName: activeHarbingerRoster?.minibossName ?? (isAir ? 'Arch-Gale Praetor' : undefined),
      minibossElement: activeHarbingerRoster?.minibossElement ?? (isAir ? 'Air' : undefined),
      minibossArchetype: activeHarbingerRoster?.minibossArchetype ?? (isAir ? 'general' : undefined),
      bossName:
        activeHarbingerRoster?.bossName ??
        `${continent.harbingerName}, ${continent.harbingerTitle.replace('Harbinger · ', '')}`,
      enemyHp: isAir ? Math.round(bossStats.hp * 1.2) : bossStats.hp,
      enemyAtk: isAir ? Math.round(bossStats.atk * 1.14) : bossStats.atk,
      goldReward: isAir ? 38000 : Math.max(35, Math.round(cp * 0.04)),
      expReward: isAir ? 165000 : Math.max(45, Math.round(cp * 0.05)),
      shardReward: isAir ? 40 : 8,
      continentId: continent.id,
      isContinentBoss: true,
      isStoryTrial: continent.id === 'earth' || isAir,
      wavePreset:
        activeHarbingerRoster?.wavePreset ??
        (continent.id === 'earth' || isAir ? 'city_end' : undefined),
      encounterLabel: `${continent.name} Finale · ${continent.harbingerName} Vanquished!`,
      locationId: isChaos
        ? 'chaos_spire'
        : continent.id === 'earth'
        ? 'split_mesa_crag'
        : isAir
        ? 'fallen_aether_crown'
        : 'pelagos_sanctuary',
      liberateNodeId:
        continent.id === 'earth'
          ? 'split_mesa_crag'
          : isAir
          ? 'fallen_aether_crown'
          : undefined,
      liberateOnClearId:
        continent.id === 'earth'
          ? 'earth_harbinger'
          : isAir
          ? 'air_harbinger'
          : undefined,
      enemyTier: isChaos ? 'overlord' : 'continent_boss',
      bossTier,
      bossArchetype: activeHarbingerRoster?.bossArchetype ?? (isChaos ? 'overlord' : 'harbinger'),
      bossElement: activeHarbingerRoster?.bossElement ?? stageElement,
    });
    setActiveTab('portal');
  };

  const handleChallengeAbyssalAscent = (tier: AbyssalAscentTier = 1) => {
    if (!isAbyssalMawErratic(state)) {
      showToast('Clear Terravora II-25 (Bramok Finale) to destabilize the Umbral Maelstrom!');
      return;
    }
    const surge = getAbyssalAscentSurgeDef(tier);
    sound.playSkill(state.heroClass);
    triggerStoryBeat('act2_abyssal_maw_erratic');
    const originTab: NavTab =
      activeTab === 'portal' ? (returnDestRef.current?.tab ?? 'map') : activeTab;
    setReturnDestination({
      tab: originTab,
      trialsSection: originTab === 'arena' ? 'directory' : undefined,
      focusedTownId: originTab === 'map' ? 'central_ocean_portal' : undefined,
    });
    setMapExpanded(false);
    setActiveDungeonRun(null);
    const bossStats = getEnemyStatsForEncounter(surge.enemyLevel, surge.recommendedCp, 'regular');
    const proxyArch =
      surge.tier >= 3 ? 'proxy_evo2' : surge.tier === 2 ? 'proxy_evo1' : 'proxy_base';
    setTrialStage({
      id: 99,
      code: surge.code,
      name: `Umbral Maelstrom · ${surge.code} (10 Waves)`,
      chapterTitle: 'Umbral Maelstrom · Chaos God Ascension',
      biome: 'spire',
      element: 'Chaos',
      enemyLevel: surge.enemyLevel,
      allowExceedActCap: true,
      recommendedCp: surge.recommendedCp,
      enemyName: 'Umbral Rift-Hound',
      enemyElement: 'Chaos',
      enemyArchetype: 'chaos_hound',
      eliteName: 'Veil Rift-Weaver',
      eliteElement: 'Chaos',
      eliteArchetype: 'chaos_mage',
      minibossArchetype: 'chaos_juggernaut',
      bossName: surge.bossTitle,
      enemyHp: bossStats.hp,
      enemyAtk: bossStats.atk,
      goldReward: 0,
      expReward: 0,
      shardReward: 0,
      continentId: 'water',
      isAbyssalAscent: true,
      abyssalSurgeTier: surge.tier,
      encounterLabel: `${surge.bossTitle} Repelled! · Abyssal Breach Sealed`,
      locationId: 'central_ocean_portal',
      orderNodeId: 'god_nyxor',
      enemyTier: 'overlord',
      bossTier: 'overlord',
      bossArchetype: proxyArch,
      bossElement: 'Chaos',
    });
    setActiveTab('portal');
  };

  const launchNodeDungeon = (
    dungeonId: DungeonId,
    difficulty: DungeonDifficulty,
    source: 'map' | 'arena' = 'arena',
    focusedTownId?: string | null
  ) => {
    const cfg = DUNGEON_CONFIGS[dungeonId];
    if (cfg.act === 'act2') {
      const gate = getPoiAccessGate(dungeonId, state);
      if (!gate.unlocked) {
        showToast(`${gate.requirementLabel} first!`);
        return;
      }
    } else if (cfg.act === 'act3') {
      if (!hasAetherisUnlocked(state)) {
        showToast('Reclaim Terravora (II-25) to unlock Aetheris dungeons!');
        return;
      }
      const poiMap: Partial<Record<DungeonId, string>> = {
        aether_cloudspire: 'cloudspire_citadel',
        aether_solaris: 'solaris_citadel',
        aether_tempest: 'tempest_eyrie',
        aether_zephyria: 'fallen_aether_crown',
      };
      const poiId = poiMap[dungeonId];
      if (poiId) {
        const gate = getPoiAccessGate(poiId, state);
        if (!gate.unlocked) {
          showToast(`${gate.requirementLabel} first!`);
          return;
        }
      }
    }
    const clears = state.dungeonClears?.[dungeonId] ?? [];
    const normalDone =
      clears.includes('normal') ||
      clears.includes('hard') ||
      clears.includes('insane') ||
      (dungeonId === 'frostcrown' &&
        Boolean(state.frostspireNormalCleared || state.liberatedNodes.includes('frostcrown_spire'))) ||
      state.liberatedNodes.includes(dungeonId);
    const hardDone =
      clears.includes('hard') ||
      clears.includes('insane') ||
      (dungeonId === 'frostcrown' && Boolean(state.frostspireHardCleared));

    if (difficulty === 'hard' && !normalDone) {
      showToast(`Clear ${cfg.title} (Normal) first!`);
      return;
    }
    if (difficulty === 'insane') {
      if (!cfg.supportsInsane) return;
      if (!hardDone) {
        showToast(`Clear ${cfg.title} (Hard) first!`);
        return;
      }
    }

    sound.playSkill(state.heroClass);
    if (source === 'map') {
      setReturnDestination({ tab: 'map', focusedTownId: focusedTownId ?? dungeonId });
    } else {
      setTrialsSection('gear');
      setReturnDestination({ tab: 'arena', trialsSection: 'gear' });
    }
    setMapExpanded(false);
    setTrialStage(null);
    setState((prev) => ({
      ...prev,
      currentContinentId:
        cfg.act === 'act3' ? 'air' : cfg.act === 'act2' ? 'earth' : 'water',
    }));
    setActiveDungeonRun({ dungeonId, difficulty, runKey: Date.now() });
    if (dungeonId === 'frostcrown') {
      triggerStoryBeat('act1_frostcrown_pre');
    }
    setActiveTab('portal');
  };

  const handleEnterDungeonDifficulty = (
    settlement: SettlementDef,
    difficulty: DungeonDifficulty
  ) => {
    const dungeonId: DungeonId =
      settlement.id === 'sun_pyramid' ||
      settlement.id === 'jade_fault_sanctum' ||
      settlement.id === 'obsidian_sunforge_core' ||
      settlement.id === 'aether_cloudspire' ||
      settlement.id === 'aether_solaris' ||
      settlement.id === 'aether_tempest' ||
      settlement.id === 'aether_zephyria'
        ? settlement.id
        : settlement.id === 'cloudspire_citadel'
        ? 'aether_cloudspire'
        : settlement.id === 'solaris_citadel'
        ? 'aether_solaris'
        : settlement.id === 'tempest_eyrie'
        ? 'aether_tempest'
        : settlement.id === 'fallen_aether_crown'
        ? 'aether_zephyria'
        : 'frostcrown';
    launchNodeDungeon(dungeonId, difficulty, 'map', settlement.id);
  };

  const handleEnterDungeon = (settlement: SettlementDef) => {
    handleEnterDungeonDifficulty(settlement, 'normal');
  };

  const handleStartEscort = (settlement: SettlementDef) => {
    sound.playSkill(state.heroClass);
    const ownerContinent =
      CONTINENTS.find((c) => c.settlements?.some((s) => s.id === settlement.id)) ?? CONTINENTS[0];
    setReturnDestination({ tab: 'map', focusedTownId: settlement.id });
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: ownerContinent.id }));
    const cp = settlement.recommendedCp ?? 1050;
    const enemyLevel = settlement.enemyLevel ?? inferEnemyLevelFromPower(cp);
    const terraEscortKey =
      ownerContinent.id === 'earth'
        ? settlement.id === 'ironroot_bastion'
          ? 'ironroot_bastion_8'
          : settlement.id
        : null;
    const terraRoster = terraEscortKey ? getTerravoraStoryRoster(terraEscortKey) : undefined;
    const bossTier = terraRoster?.bossTier ?? 'miniboss';
    const escortStats = getEnemyStatsForEncounter(enemyLevel, cp, 'regular');
    setTrialStage({
      id: 4,
      code: 'ESCT',
      name: `${settlement.name} Route`,
      biome: ownerContinent.id === 'earth' ? 'shrine' : 'ruins',
      element: terraRoster?.bossElement ?? (ownerContinent.id === 'earth' ? 'Earth' : 'Shadow'),
      enemyLevel,
      recommendedCp: cp,
      enemyName: terraRoster?.enemyName ?? 'Corsair Sea-Raider',
      enemyElement: terraRoster?.enemyElement,
      enemyArchetype: terraRoster?.enemyArchetype,
      enemyAltName: terraRoster?.enemyAltName,
      enemyAltElement: terraRoster?.enemyAltElement,
      enemyAltArchetype: terraRoster?.enemyAltArchetype,
      eliteName: terraRoster?.eliteName,
      eliteElement: terraRoster?.eliteElement,
      eliteArchetype: terraRoster?.eliteArchetype,
      bossName: terraRoster?.bossName ?? `${settlement.name} Ambush Captain`,
      enemyHp: escortStats.hp,
      enemyAtk: escortStats.atk,
      goldReward: Math.max(25, Math.round(cp * 0.038)),
      expReward: Math.max(30, Math.round(cp * 0.046)),
      shardReward: 4,
      continentId: ownerContinent.id,
      locationId: settlement.id,
      encounterLabel: `${settlement.name} Secured!`,
      enemyTier: bossTier,
      bossTier,
      bossArchetype: terraRoster?.bossArchetype ?? 'corsair',
      bossElement: terraRoster?.bossElement ?? 'Shadow',
    });
    setActiveTab('portal');
  };

  const handleUseHubMarket = (settlement: SettlementDef) => {
    if (state.currentContinentId !== 'water') {
      showToast('Travel to Pelagos first');
      return;
    }

    if (settlement.id === 'reef_trade_city') {
      if (!state.familiarUnlocked) {
        showToast('Familiars unlock in Chapter 1');
        return;
      }
      if (state.gold < 180) {
        showToast('Need 180G');
        return;
      }
      sound.playUpgrade();
      setState((prev) => ({
        ...prev,
        gold: prev.gold - 180,
        materials: {
          ...prev.materials,
          spiritDew: (prev.materials.spiritDew ?? 0) + 3,
          soulFruit: (prev.materials.soulFruit ?? 0) + 1,
        },
      }));
      showToast('Reef Grove: +3 Spirit Dew · +1 Soul Fruit');
    } else if (settlement.id === 'solstice_harbor') {
      if (state.gold < 150) {
        showToast('Need 150G');
        return;
      }
      const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
      const slot = slots[Math.floor(Math.random() * slots.length)];
      const forged = rollLootFromTable(
        PROLOGUE_STORY_LOOT_TABLE,
        slot,
        1,
        state.heroClass,
        0
      );
      sound.playUpgrade();
      setState((prev) => {
        const gearOutcome = processIncomingGear(prev, [forged]);
        return {
          ...prev,
          gold: prev.gold - 150,
          starShards: prev.starShards + gearOutcome.shardGain,
          materials: {
            ...prev.materials,
            ore: prev.materials.ore + gearOutcome.oreGain,
            refinedOre: prev.materials.refinedOre + gearOutcome.refinedOreGain,
          },
          inventory: gearOutcome.inventory,
          codexGear: Array.from(new Set([...(prev.codexGear ?? []), ...gearOutcome.codexTokens])),
        };
      });
      showToast(`Smithy Crafted: [T${forged.tier}] ${forged.name}`);
    }
  };

  const getPoiPromoMaterial = (settlementId: string): PelagosPromoMaterialKey => {
    if (
      settlementId === 'abyss_shrine' ||
      settlementId === 'tide_shrine_east' ||
      settlementId === 'wreck_schooner' ||
      settlementId === 'glass_tide_cathedral'
    ) {
      return 'abyssalPearl';
    }
    if (
      settlementId === 'coral_shrine' ||
      settlementId === 'tide_shrine_north' ||
      settlementId === 'wreck_barge' ||
      settlementId === 'pearl_cavern' ||
      settlementId === 'sunken_lore'
    ) {
      return 'coralAmber';
    }
    return 'seaGlass';
  };

  const getPoiTier = (settlementId: string): 1 | 2 | 3 => {
    if (
      settlementId === 'wreck_schooner' ||
      settlementId === 'tide_shrine_east' ||
      settlementId === 'glass_tide_cathedral' ||
      settlementId === 'earth_shrine_east' ||
      settlementId === 'air_shrine_east'
    ) {
      return 3;
    }
    if (
      settlementId === 'wreck_barge' ||
      settlementId === 'tide_shrine_north' ||
      settlementId === 'earth_shrine_west' ||
      settlementId === 'air_shrine_west'
    ) {
      return 2;
    }
    return 1;
  };

  const handleActivateShrine = (settlement: SettlementDef) => {
    const gate = getPoiAccessGate(settlement.id, state);
    if (!gate.unlocked) {
      showToast(`Clear ${gate.requirementLabel} first!`);
      return;
    }
    if (state.activatedShrines.includes(settlement.id)) return;
    const tier = getPoiTier(settlement.id);
    const matKey = getPoiPromoMaterial(settlement.id);
    const matName = PELAGOS_PROMO_MATERIALS[matKey].name;
    const rewardGold = tier === 3 ? 650 : tier === 2 ? 450 : 280;
    const rewardExp = tier === 3 ? 400 : tier === 2 ? 280 : 180;
    const rewardShards = tier === 3 ? 18 : tier === 2 ? 14 : 10;
    const rewardEssence = tier === 3 ? 18 : tier === 2 ? 14 : 10;
    const rewardRefined = tier === 3 ? 8 : tier === 2 ? 5 : 3;
    const rewardAstral = tier === 3 ? 4 : tier === 2 ? 2 : 0;
    const rewardMat = tier === 3 ? 5 : tier === 2 ? 4 : 3;
    const ingKey: ContinentIngredientKey =
      settlement.id === 'tide_shrine_north' ? 'emberRoot' : 'tideKelp';
    const ingGain = 3;
    sound.playUpgrade();
    setState((prev) => ({
      ...applyExpAndRewards(prev, rewardGold, rewardExp, rewardShards),
      skillEssence: prev.skillEssence + rewardEssence,
      prayerSeals: prev.prayerSeals + 1,
      materials: {
        ...prev.materials,
        refinedOre: prev.materials.refinedOre + rewardRefined,
        astralOre: prev.materials.astralOre + rewardAstral,
        [matKey]: (prev.materials[matKey] ?? 0) + rewardMat,
        [ingKey]: (prev.materials[ingKey] ?? 0) + ingGain,
      },
      activatedShrines: [...prev.activatedShrines, settlement.id],
    }));
    const items: Array<{ kind: ResourceKind; label: string }> = [
      { kind: 'gold', label: `+${rewardGold}` },
      { kind: 'starShards', label: `+${rewardShards}` },
      { kind: 'skillEssence', label: `+${rewardEssence}` },
      { kind: matKey, label: `+${rewardMat}` },
      { kind: ingKey, label: `+${ingGain}` },
      { kind: 'refinedOre', label: `+${rewardRefined}` },
      { kind: 'prayerSeals', label: '+1' },
    ];
    if (rewardAstral > 0) items.push({ kind: 'astralOre', label: `+${rewardAstral}` });
    showLootBanner(`${settlement.name} Awakened`, items, matName);
  };

  const handleSalvageWreck = (settlement: SettlementDef) => {
    const gate = getPoiAccessGate(settlement.id, state);
    if (!gate.unlocked) {
      showToast(`Clear ${gate.requirementLabel} first!`);
      return;
    }
    const now = Date.now();
    const last = state.salvagedNodes[settlement.id] ?? 0;
    const remMs = 90_000 - (now - last);
    const useEnergyBypass = remMs > 0;
    if (useEnergyBypass && (state.energy ?? 0) < 20) {
      showToast(`Recovers in ${Math.ceil(remMs / 1000)}s (or 20⚡ to instant-salvage)`);
      return;
    }
    const isGeode = settlement.id.startsWith('geode_');
    const isSkyWreck = settlement.id.startsWith('skywreck_');
    const tier = isGeode || isSkyWreck ? 3 : getPoiTier(settlement.id);
    const randInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
    const foundGold = isSkyWreck
      ? randInt(3500, 5500)
      : isGeode
      ? randInt(1400, 2200)
      : tier === 3
      ? randInt(720, 950)
      : tier === 2
      ? randInt(450, 600)
      : randInt(240, 340);
    const foundExp = isSkyWreck ? 12000 : isGeode ? 2600 : tier === 3 ? 400 : tier === 2 ? 260 : 140;
    const foundShards = isSkyWreck
      ? randInt(26, 38)
      : isGeode
      ? randInt(16, 24)
      : tier === 3
      ? randInt(12, 17)
      : tier === 2
      ? randInt(9, 13)
      : randInt(6, 8);
    const foundEssence = isSkyWreck
      ? randInt(36, 52)
      : isGeode
      ? randInt(22, 34)
      : tier === 3
      ? randInt(14, 20)
      : tier === 2
      ? randInt(10, 15)
      : randInt(6, 10);
    const foundWood = isSkyWreck
      ? randInt(24, 38)
      : isGeode
      ? randInt(10, 18)
      : tier === 3
      ? randInt(30, 44)
      : tier === 2
      ? randInt(22, 32)
      : randInt(14, 22);
    const foundStone = isSkyWreck
      ? randInt(24, 38)
      : isGeode
      ? randInt(38, 56)
      : tier === 3
      ? randInt(22, 34)
      : tier === 2
      ? randInt(16, 24)
      : randInt(10, 16);
    const foundOre = isSkyWreck
      ? randInt(32, 48)
      : isGeode
      ? randInt(28, 42)
      : tier === 3
      ? randInt(16, 24)
      : tier === 2
      ? randInt(12, 18)
      : randInt(8, 12);
    const foundRefined = isSkyWreck
      ? randInt(12, 18)
      : isGeode
      ? randInt(8, 14)
      : tier === 3
      ? randInt(6, 10)
      : tier === 2
      ? randInt(4, 7)
      : randInt(2, 4);
    const foundAstral = isSkyWreck
      ? randInt(6, 10)
      : isGeode
      ? randInt(4, 7)
      : tier === 3
      ? randInt(4, 7)
      : tier === 2
      ? randInt(2, 4)
      : Math.random() < 0.5
      ? 1
      : 0;
    const foundSeals = isSkyWreck
      ? 2
      : tier === 3
      ? 1
      : tier === 2
      ? Math.random() < 0.65
        ? 1
        : 0
      : Math.random() < 0.4
      ? 1
      : 0;
    const matKey = getPoiPromoMaterial(settlement.id);
    const matCount = isSkyWreck ? randInt(8, 12) : tier === 3 ? randInt(5, 8) : tier === 2 ? randInt(4, 6) : randInt(3, 5);
    const ingKey: ContinentIngredientKey = isSkyWreck ? 'iceDew' : isGeode ? 'emberRoot' : 'tideKelp';
    const ingCount = isSkyWreck ? 4 : tier === 3 ? 3 : 2;
    sound.playUpgrade();
    setState((prev) => ({
      ...applyExpAndRewards(prev, foundGold, foundExp, foundShards),
      energy: useEnergyBypass ? Math.max(0, (prev.energy ?? 0) - 20) : prev.energy ?? 0,
      skillEssence: prev.skillEssence + foundEssence,
      prayerSeals: prev.prayerSeals + foundSeals,
      materials: {
        ...prev.materials,
        wood: prev.materials.wood + foundWood,
        stone: prev.materials.stone + foundStone,
        ore: prev.materials.ore + foundOre,
        refinedOre: prev.materials.refinedOre + foundRefined,
        astralOre: prev.materials.astralOre + foundAstral,
        [matKey]: (prev.materials[matKey] ?? 0) + matCount,
        [ingKey]: (prev.materials[ingKey] ?? 0) + ingCount,
      },
      salvagedNodes: { ...prev.salvagedNodes, [settlement.id]: now },
    }));
    const items: Array<{ kind: ResourceKind; label: string }> = [
      { kind: 'gold', label: `+${foundGold}` },
      { kind: 'stone', label: `+${foundStone}` },
      { kind: 'ore', label: `+${foundOre}` },
      { kind: 'refinedOre', label: `+${foundRefined}` },
      { kind: ingKey, label: `+${ingCount}` },
      { kind: 'starShards', label: `+${foundShards}` },
      { kind: 'skillEssence', label: `+${foundEssence}` },
    ];
    if (!isGeode) items.splice(1, 0, { kind: 'wood', label: `+${foundWood}` });
    if (foundAstral > 0) items.push({ kind: 'astralOre', label: `+${foundAstral}` });
    if (foundSeals > 0) items.push({ kind: 'prayerSeals', label: `+${foundSeals}` });
    showLootBanner(
      `${isGeode ? 'Mined' : isSkyWreck ? 'Salvaged Sky-Wreck:' : 'Salvaged'} ${settlement.name}${useEnergyBypass ? ' (-20⚡)' : ''}`,
      items
    );
  };

  const handleGatherPoi = (settlement: SettlementDef) => {
    const gate = getPoiAccessGate(settlement.id, state);
    if (!gate.unlocked) {
      showToast(`Clear ${gate.requirementLabel} first!`);
      return;
    }
    const now = Date.now();
    const last = state.salvagedNodes[settlement.id] ?? 0;
    const remMs = 90_000 - (now - last);
    const useEnergyBypass = remMs > 0;
    if (useEnergyBypass && (state.energy ?? 0) < 20) {
      showToast(`Recharges in ${Math.ceil(remMs / 1000)}s (or 20⚡ to instant-gather)`);
      return;
    }
    const tier = getPoiTier(settlement.id);
    const matKey = getPoiPromoMaterial(settlement.id);
    const matCount = tier === 3 ? 5 : tier === 2 ? 4 : 3;
    const rewardGold = tier === 3 ? 480 : tier === 2 ? 320 : 180;
    const rewardExp = tier === 3 ? 320 : tier === 2 ? 220 : 130;
    const rewardShards = tier === 3 ? 11 : tier === 2 ? 8 : 5;
    const rewardEssence = tier === 3 ? 14 : tier === 2 ? 10 : 6;
    const rewardWood = tier === 3 ? 14 : tier === 2 ? 10 : 6;
    const rewardStone = tier === 3 ? 14 : tier === 2 ? 10 : 6;
    const rewardOre = tier === 3 ? 12 : tier === 2 ? 8 : 5;
    const rewardRefined = tier === 3 ? 6 : tier === 2 ? 4 : 2;
    const rewardAstral = tier === 3 ? 4 : tier === 2 ? 2 : 0;
    const ingKey: ContinentIngredientKey =
      settlement.id === 'glass_tide_cathedral' ? 'iceDew' : 'tideKelp';
    const ingGain = tier === 3 ? 3 : 2;
    sound.playUpgrade();
    setState((prev) => ({
      ...applyExpAndRewards(prev, rewardGold, rewardExp, rewardShards),
      energy: useEnergyBypass ? Math.max(0, (prev.energy ?? 0) - 20) : prev.energy ?? 0,
      skillEssence: prev.skillEssence + rewardEssence,
      materials: {
        ...prev.materials,
        wood: prev.materials.wood + rewardWood,
        stone: prev.materials.stone + rewardStone,
        ore: prev.materials.ore + rewardOre,
        refinedOre: prev.materials.refinedOre + rewardRefined,
        astralOre: prev.materials.astralOre + rewardAstral,
        [matKey]: (prev.materials[matKey] ?? 0) + matCount,
        [ingKey]: (prev.materials[ingKey] ?? 0) + ingGain,
      },
      salvagedNodes: { ...prev.salvagedNodes, [settlement.id]: now },
    }));
    const items: Array<{ kind: ResourceKind; label: string }> = [
      { kind: 'gold', label: `+${rewardGold}` },
      { kind: matKey, label: `+${matCount}` },
      { kind: ingKey, label: `+${ingGain}` },
      { kind: 'ore', label: `+${rewardOre}` },
      { kind: 'refinedOre', label: `+${rewardRefined}` },
      { kind: 'starShards', label: `+${rewardShards}` },
      { kind: 'skillEssence', label: `+${rewardEssence}` },
    ];
    if (rewardAstral > 0) items.push({ kind: 'astralOre', label: `+${rewardAstral}` });
    showLootBanner(
      `Gathered ${settlement.name}${useEnergyBypass ? ' (-20⚡)' : ''}`,
      items
    );
  };

  const handleInteractSmuggler = (action: 'unlock' | 'raid' | 'buy') => {
    const gate = getPoiAccessGate('smugglers_cove', state);
    if (!gate.unlocked) {
      showToast(`Clear ${gate.requirementLabel} first!`);
      return;
    }
    if (action === 'unlock') {
      if (state.gold < 100) {
        showToast('Need 100G');
        return;
      }
      sound.playUpgrade();
      setState((prev) => ({
        ...prev,
        gold: prev.gold - 100,
        smugglerUnlocked: true,
      }));
      showToast("Smuggler's Cove unlocked!");
    } else if (action === 'buy') {
      if (!state.smugglerUnlocked) return;
      if (state.gold < 140) {
        showToast('Need 140G');
        return;
      }
      const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
      const slot = slots[Math.floor(Math.random() * slots.length)];
      const relic = rollLootFromTable(
        PROLOGUE_STORY_LOOT_TABLE,
        slot,
        1,
        state.heroClass,
        0
      );
      sound.playUpgrade();
      setState((prev) => {
        const gearOutcome = processIncomingGear(prev, [relic]);
        return {
          ...prev,
          gold: prev.gold - 140,
          starShards: prev.starShards + gearOutcome.shardGain,
          materials: {
            ...prev.materials,
            ore: prev.materials.ore + gearOutcome.oreGain,
            refinedOre: prev.materials.refinedOre + gearOutcome.refinedOreGain,
          },
          inventory: gearOutcome.inventory,
          codexGear: Array.from(new Set([...(prev.codexGear ?? []), ...gearOutcome.codexTokens])),
        };
      });
      showToast(`Bought: [T${relic.tier}] ${relic.name}`);
    } else {
      sound.playSkill(state.heroClass);
      setReturnDestination({ tab: 'map', focusedTownId: 'smugglers_cove' });
      setMapExpanded(false);
      setState((prev) => ({ ...prev, currentContinentId: 'water' }));
      const coveStats = getEnemyStatsForEncounter(16, 6500, 'regular');
      setTrialStage({
        id: 5,
        code: 'COVE',
        name: "Smuggler's Cove",
        biome: 'ruins',
        element: 'Shadow',
        enemyLevel: 16,
        recommendedCp: 6500,
        enemyName: 'Corsair Cutthroat',
        bossName: 'Captain Marlowe, Black-Sail',
        enemyHp: coveStats.hp,
        enemyAtk: coveStats.atk,
        goldReward: 260,
        expReward: 200,
        shardReward: 12,
        continentId: 'water',
        locationId: 'smugglers_cove',
        liberateNodeId: 'smugglers_cove',
        encounterLabel: "Smuggler's Cove Plundered!",
        enemyTier: 'miniboss',
        bossTier: 'miniboss',
        bossArchetype: 'corsair',
        bossElement: 'Shadow',
      });
      setActiveTab('portal');
    }
  };

  const handleBuySmugglerOffer = (offerId: string) => {
    const gate = getPoiAccessGate('smugglers_cove', state);
    if (!gate.unlocked) {
      showToast(`Clear ${gate.requirementLabel} first!`);
      return;
    }
    if (!state.smugglerUnlocked) {
      showToast("Unlock Smuggler's Cove trade first!");
      return;
    }
    const stock = getSmugglerStockWindow(Date.now());
    const offer = stock.offers.find((o) => o.id === offerId);
    if (!offer) return;
    const purchaseKey = `${stock.windowKey}:${offer.id}`;
    if ((state.smugglerPurchases ?? {})[purchaseKey]) {
      showToast('Already purchased this rotation');
      return;
    }
    if (offer.costGold && state.gold < offer.costGold) {
      showToast(`Need ${offer.costGold}G`);
      return;
    }
    if (offer.costShards && state.starShards < offer.costShards) {
      showToast(`Need ${offer.costShards} Star Shards`);
      return;
    }

    let droppedRelic: GearItem | null = null;
    if (offer.reward.relic) {
      const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
      const slot = slots[Math.floor(Math.random() * slots.length)];
      const allowCh1 = isPrologueCleared(state);
      droppedRelic = rollLootFromTable(
        allowCh1 ? ['rare', 'epic', 'legendary'] : PROLOGUE_STORY_LOOT_TABLE,
        slot,
        1,
        state.heroClass,
        allowCh1 ? 1 : 0,
        allowCh1 ? 25 : 10
      );
    }

    sound.playUpgrade();
    setState((prev) => {
      const gearOutcome = processIncomingGear(prev, droppedRelic ? [droppedRelic] : []);
      return {
        ...prev,
        gold: prev.gold - (offer.costGold ?? 0),
        starShards: prev.starShards - (offer.costShards ?? 0) + gearOutcome.shardGain,
        skillEssence: prev.skillEssence + (offer.reward.skillEssence ?? 0),
        prayerSeals: prev.prayerSeals + (offer.reward.prayerSeals ?? 0),
        materials: {
          ...prev.materials,
          ore: prev.materials.ore + (offer.reward.ore ?? 0) + gearOutcome.oreGain,
          refinedOre:
            prev.materials.refinedOre +
            (offer.reward.refinedOre ?? 0) +
            gearOutcome.refinedOreGain,
          astralOre: (prev.materials.astralOre ?? 0) + (offer.reward.astralOre ?? 0),
          wood: (prev.materials.wood ?? 0) + (offer.reward.wood ?? 0),
          stone: (prev.materials.stone ?? 0) + (offer.reward.stone ?? 0),
          spiritDew: (prev.materials.spiritDew ?? 0) + (offer.reward.spiritDew ?? 0),
          soulFruit: (prev.materials.soulFruit ?? 0) + (offer.reward.soulFruit ?? 0),
        },
        inventory: gearOutcome.inventory,
        codexGear:
          gearOutcome.codexTokens.length > 0
            ? Array.from(new Set([...(prev.codexGear ?? []), ...gearOutcome.codexTokens]))
            : prev.codexGear ?? [],
        smugglerPurchases: {
          ...(prev.smugglerPurchases ?? {}),
          [purchaseKey]: Date.now(),
        },
      };
    });

    const items: Array<{ kind: ResourceKind; label: string }> = [];
    if (offer.reward.ore) items.push({ kind: 'ore', label: `+${offer.reward.ore}` });
    if (offer.reward.refinedOre) items.push({ kind: 'refinedOre', label: `+${offer.reward.refinedOre}` });
    if (offer.reward.astralOre) items.push({ kind: 'astralOre', label: `+${offer.reward.astralOre}` });
    if (offer.reward.wood) items.push({ kind: 'wood', label: `+${offer.reward.wood}` });
    if (offer.reward.stone) items.push({ kind: 'stone', label: `+${offer.reward.stone}` });
    if (offer.reward.spiritDew) items.push({ kind: 'spiritDew', label: `+${offer.reward.spiritDew}` });
    if (offer.reward.soulFruit) items.push({ kind: 'soulFruit', label: `+${offer.reward.soulFruit}` });
    if (offer.reward.skillEssence) items.push({ kind: 'skillEssence', label: `+${offer.reward.skillEssence}` });
    if (offer.reward.prayerSeals) items.push({ kind: 'prayerSeals', label: `+${offer.reward.prayerSeals}` });
    showLootBanner(
      `Smuggler: ${offer.label}`,
      items,
      droppedRelic ? `[${RARITY_CONFIG[droppedRelic.rarity].label}] ${droppedRelic.name}` : undefined
    );
  };

  const handleRunContract = (contract: PelagosContractDef & {
    isDaily?: boolean;
    rewardOre?: number;
    rewardEssence?: number;
    rewardRerollTokens?: number;
  }) => {
    const isDaily = Boolean(contract.isDaily || contract.id.startsWith('daily_contract_'));
    const effKey = getEffectiveDailyKey(state);
    const doneDaily =
      state.dailyContractsDay === effKey ? state.dailyContractsCompleted ?? [] : [];
    if (isDaily ? doneDaily.includes(contract.id) : state.completedContracts.includes(contract.id)) {
      return;
    }
    const isTerravoraContract =
      contract.id.startsWith('contract_terra_') ||
      contract.id.startsWith('daily_contract_earth_');
    const isAetherisContract =
      contract.id.startsWith('contract_air_') ||
      contract.id.startsWith('daily_contract_air_');

    if (contract.kind === 'supply') {
      const cost = contract.goldCost ?? 100;
      if (state.gold < cost) {
        showToast(`Need ${cost}G`);
        return;
      }
      sound.playUpgrade();
      setState((prev) => {
        const curEffKey = getEffectiveDailyKey(prev);
        const curDoneDaily =
          prev.dailyContractsDay === curEffKey ? prev.dailyContractsCompleted ?? [] : [];
        return {
          ...applyExpAndRewards(prev, contract.rewardGold, contract.rewardExp, contract.rewardShards),
          ...addDailyProgress(prev, { contracts: 1 }),
          skillEssence: prev.skillEssence + (contract.rewardEssence ?? 0),
          rerollTokens: (prev.rerollTokens ?? 0) + (contract.rewardRerollTokens ?? 0),
          materials: {
            ...prev.materials,
            ore: prev.materials.ore + (contract.rewardOre ?? (isAetherisContract ? 26 : isTerravoraContract ? 18 : 1)),
            stone: prev.materials.stone + (isAetherisContract ? 28 : isTerravoraContract ? 22 : 0),
            refinedOre: prev.materials.refinedOre + (isAetherisContract ? 6 : 0),
            astralOre: prev.materials.astralOre + (isAetherisContract ? 2 : 0),
          },
          gold: prev.gold - cost,
          completedContracts: isDaily
            ? prev.completedContracts
            : [...prev.completedContracts, contract.id],
          dailyContractsDay: curEffKey,
          dailyContractsCompleted: isDaily
            ? Array.from(new Set([...curDoneDaily, contract.id]))
            : curDoneDaily,
        };
      });
      showToast(`Completed: ${contract.hubName}`);
      return;
    }

    sound.playSkill(state.heroClass);
    setReturnDestination({ tab: 'map' });
    setMapExpanded(false);
    const continentId = isAetherisContract ? 'air' : isTerravoraContract ? 'earth' : 'water';
    setState((prev) => ({ ...prev, currentContinentId: continentId }));
    const isDungeon = contract.kind === 'dungeon';
    const isSeadrake = contract.id === 'contract_seadrakes';
    const terraContractLocation =
      contract.id === 'contract_terra_pyramid'
        ? 'sun_pyramid'
        : contract.id === 'contract_terra_slaghammer'
        ? 'outpost_slaghammer'
        : contract.id === 'contract_terra_cragspire'
        ? 'cragspire_city'
        : contract.id === 'contract_terra_sunforge'
        ? 'sunforge_citadel'
        : 'sandstone_crossing';
    const airContractLocation =
      contract.id === 'contract_air_quay'
        ? 'azure_quay_city'
        : contract.id === 'contract_air_cloudspire'
        ? 'cloudspire_citadel'
        : contract.id === 'contract_air_cerulean'
        ? 'cerulean_atoll_city'
        : contract.id === 'contract_air_solaris'
        ? 'solaris_citadel'
        : contract.id === 'contract_air_tempest'
        ? 'tempest_eyrie'
        : 'cloudrest_isle';
    const terraContractRoster =
      isTerravoraContract && !isDungeon
        ? getTerravoraStoryRoster(terraContractLocation)
        : undefined;
    const airContractRoster = isAetherisContract
      ? getAetherisStoryRoster(airContractLocation)
      : undefined;
    const activeContractRoster = terraContractRoster ?? airContractRoster;
    const scaledLv = getScaledContractEnemyLevel(contract, state.level, continentId);
    const bossTier = activeContractRoster?.bossTier ?? (isDungeon ? 'boss' : 'miniboss');
    const scaledCp = isAetherisContract
      ? Math.max(contract.recommendedCp ?? 2_000_000, getEncounterRecommendedPower(scaledLv, { waveCount: isDungeon ? 4 : 3, bossTier }))
      : getEncounterRecommendedPower(scaledLv, {
          waveCount: isDungeon ? 3 : 2,
          bossTier,
        });
    const contractStats = getEnemyStatsForEncounter(scaledLv, scaledCp, 'regular');
    const contractElement = activeContractRoster
      ? activeContractRoster.bossElement
      : isAetherisContract
      ? 'Air'
      : isTerravoraContract
      ? 'Earth'
      : isDungeon
      ? 'Void'
      : isSeadrake
      ? 'Blight'
      : 'Ash';
    setTrialStage({
      id: isDungeon ? 6 : 4,
      code: isAetherisContract ? 'AETH' : isTerravoraContract ? 'TRVO' : isDungeon ? 'FROS' : 'CNTR',
      name: contract.hubName,
      biome: isAetherisContract ? 'spire' : isDungeon ? 'shrine' : 'ruins',
      element: contractElement,
      enemyLevel: scaledLv,
      recommendedCp: scaledCp,
      allowExceedActCap: isAetherisContract,
      isStoryTrial: isAetherisContract,
      wavePreset: activeContractRoster?.wavePreset ?? (isAetherisContract ? 'standard' : undefined),
      enemyName:
        activeContractRoster?.enemyName ??
        contract.enemyName ??
        (isAetherisContract ? 'Gale-Cut Corsair' : isTerravoraContract ? 'Sandstone Skirmisher' : 'Pelagos Raider'),
      enemyElement: activeContractRoster?.enemyElement,
      enemyArchetype: activeContractRoster?.enemyArchetype,
      enemyAltName: activeContractRoster?.enemyAltName,
      enemyAltElement: activeContractRoster?.enemyAltElement,
      enemyAltArchetype: activeContractRoster?.enemyAltArchetype,
      eliteName: activeContractRoster?.eliteName,
      eliteElement: activeContractRoster?.eliteElement,
      eliteArchetype: activeContractRoster?.eliteArchetype,
      eliteAltName: activeContractRoster?.eliteAltName,
      eliteAltElement: activeContractRoster?.eliteAltElement,
      eliteAltArchetype: activeContractRoster?.eliteAltArchetype,
      minibossName: activeContractRoster?.minibossName,
      minibossElement: activeContractRoster?.minibossElement,
      minibossArchetype: activeContractRoster?.minibossArchetype,
      bossName: activeContractRoster?.bossName ?? contract.bossName ?? contract.hubName,
      enemyHp: contractStats.hp,
      enemyAtk: contractStats.atk,
      goldReward: Math.max(30, Math.round(contract.rewardGold / 2)),
      expReward: Math.max(40, Math.round(contract.rewardExp / 2)),
      shardReward: Math.max(3, Math.round(contract.rewardShards / 2)),
      woodReward: isDungeon && !isTerravoraContract && !isAetherisContract ? 8 : undefined,
      stoneReward: isDungeon ? (isAetherisContract ? 32 : isTerravoraContract ? 24 : 8) : undefined,
      contractId: contract.id,
      continentId,
      locationId: isAetherisContract
        ? airContractLocation
        : isTerravoraContract
        ? terraContractLocation
        : contract.id === 'contract_frostcrown'
        ? 'frostcrown_spire'
        : contract.id === 'contract_seadrakes'
        ? 'shellcove'
        : 'outpost_ashen_fang',
      outpostId:
        contract.id === 'contract_ashenfang'
          ? 'outpost_ashen_fang'
          : contract.id === 'contract_terra_slaghammer'
          ? 'outpost_slaghammer'
          : undefined,
      liberateNodeId:
        contract.id === 'contract_frostcrown'
          ? 'frostcrown_spire'
          : contract.id === 'contract_ashenfang'
          ? 'outpost_ashen_fang'
          : contract.id === 'contract_terra_pyramid'
          ? 'sun_pyramid'
          : contract.id === 'contract_terra_slaghammer'
          ? 'outpost_slaghammer'
          : contract.id === 'contract_terra_cragspire'
          ? 'cragspire_city'
          : contract.id === 'contract_terra_sunforge'
          ? 'sunforge_citadel'
          : contract.id === 'contract_terra_strait'
          ? 'sandstone_crossing'
          : contract.id === 'contract_air_quay'
          ? 'azure_quay_city'
          : contract.id === 'contract_air_cloudspire'
          ? 'cloudspire_citadel'
          : contract.id === 'contract_air_cerulean'
          ? 'cerulean_atoll_city'
          : contract.id === 'contract_air_solaris'
          ? 'solaris_citadel'
          : contract.id === 'contract_air_tempest'
          ? 'tempest_eyrie'
          : undefined,
      encounterLabel: `Contract Complete: ${contract.hubName}`,
      enemyTier: bossTier,
      bossTier,
      bossArchetype:
        activeContractRoster?.bossArchetype ??
        (isAetherisContract ? 'general' : isTerravoraContract ? 'siege' : isDungeon ? 'general' : isSeadrake ? 'beast' : 'corsair'),
      bossElement: contractElement,
      isGeneralBoss: isDungeon,
    });
    setActiveTab('portal');
  };

  const handleRaidOutpost = (settlement: SettlementDef) => {
    sound.playSkill(state.heroClass);
    const ownerContinent =
      CONTINENTS.find((c) => c.settlements?.some((s) => s.id === settlement.id)) ?? CONTINENTS[0];
    setReturnDestination({ tab: 'map', focusedTownId: settlement.id });
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: ownerContinent.id }));
    const megaInfo = MEGACAMP_INFO[settlement.id];
    const cp = settlement.recommendedCp ?? 36000;
    const enemyLevel = settlement.enemyLevel ?? inferEnemyLevelFromPower(cp);

    if (settlement.tier === 'megacamp' || megaInfo) {
      if (settlement.id === 'megacamp_tempest_armada') {
        triggerStoryBeat('act3_armada_pre');
      }
      const airMegaRoster =
        ownerContinent.id === 'air' ? getAetherisStoryRoster(settlement.id) : undefined;
      const bossStats = getEnemyStatsForEncounter(enemyLevel, cp, 'regular');
      const factionKey = settlement.megacampFaction ?? megaInfo?.faction ?? 'bandits';
      const isBandit = factionKey === 'bandits';
      const isAirMega = ownerContinent.id === 'air';
      setTrialStage({
        id: 6,
        code: isAirMega ? 'ARMADA' : isBandit ? 'BHQ' : 'DHQ',
        name: settlement.name,
        biome: isAirMega ? 'spire' : isBandit ? 'ruins' : 'shrine',
        element: airMegaRoster?.bossElement ?? (isBandit ? 'Ash' : 'Shadow'),
        enemyLevel,
        recommendedCp: cp,
        allowExceedActCap: isAirMega,
        isStoryTrial: isAirMega,
        wavePreset: airMegaRoster?.wavePreset,
        isMultiWaveTrial: true,
        suppressFaction: isAirMega ? undefined : factionKey,
        enemyName: airMegaRoster?.enemyName ?? (isBandit ? 'Redhand Marauder' : 'Eclipse Void-Knight'),
        enemyElement: airMegaRoster?.enemyElement,
        enemyArchetype: airMegaRoster?.enemyArchetype,
        enemyAltName: airMegaRoster?.enemyAltName,
        enemyAltElement: airMegaRoster?.enemyAltElement,
        enemyAltArchetype: airMegaRoster?.enemyAltArchetype,
        eliteName: airMegaRoster?.eliteName,
        eliteElement: airMegaRoster?.eliteElement,
        eliteArchetype: airMegaRoster?.eliteArchetype,
        eliteAltName: airMegaRoster?.eliteAltName,
        eliteAltElement: airMegaRoster?.eliteAltElement,
        eliteAltArchetype: airMegaRoster?.eliteAltArchetype,
        minibossName: airMegaRoster?.minibossName ?? (isBandit ? 'Redhand Siege Captain' : 'Eclipse Null-Magus'),
        minibossElement: airMegaRoster?.minibossElement,
        minibossArchetype: airMegaRoster?.minibossArchetype,
        bossName: airMegaRoster?.bossName ?? settlement.bossName ?? settlement.name,
        enemyHp: bossStats.hp,
        enemyAtk: bossStats.atk,
        goldReward: isAirMega ? 18000 : Math.max(420, Math.round(cp * 0.014)),
        expReward: isAirMega ? 55000 : Math.max(900, Math.round(cp * 0.032)),
        shardReward: isAirMega ? 36 : isBandit ? 20 : 24,
        woodReward: isAirMega ? 24 : isBandit ? 16 : 12,
        stoneReward: isAirMega ? 28 : isBandit ? 16 : 12,
        continentId: ownerContinent.id,
        locationId: settlement.id,
        outpostId: settlement.id,
        liberateNodeId: isAirMega ? settlement.id : undefined,
        encounterLabel: isAirMega
          ? `${settlement.name} Shattered! The sky-dreadnought armada is broken.`
          : `${settlement.name} Overthrown! ${
              isBandit ? 'Bandit' : 'Darkness'
            } raids suppressed for 15m.`,
        enemyTier: airMegaRoster?.bossTier ?? 'boss',
        bossTier: airMegaRoster?.bossTier ?? 'boss',
        bossArchetype: airMegaRoster?.bossArchetype ?? (isBandit ? 'siege' : 'general'),
        bossElement: airMegaRoster?.bossElement ?? (isBandit ? 'Ash' : 'Chaos'),
        isGeneralBoss: isAirMega || !isBandit,
      });
      setActiveTab('portal');
      return;
    }

    if (settlement.id === 'outpost_stormtalon') {
      triggerStoryBeat('act3_stormtalon_pre');
    }

    const terraOutpostRoster =
      ownerContinent.id === 'earth' ? getTerravoraStoryRoster(settlement.id) : undefined;
    const airOutpostRoster =
      ownerContinent.id === 'air' ? getAetherisStoryRoster(settlement.id) : undefined;
    const activeOutpostRoster = terraOutpostRoster ?? airOutpostRoster;
    const outpostElement = activeOutpostRoster
      ? activeOutpostRoster.bossElement
      : ownerContinent.id === 'earth'
      ? 'Earth'
      : ownerContinent.id === 'air'
      ? 'Air'
      : settlement.id === 'outpost_rimeblight'
      ? 'Blight'
      : settlement.id === 'outpost_ashen_fang'
      ? 'Ash'
      : settlement.id === 'outpost_gloomwake'
      ? 'Chaos'
      : 'Shadow';
    const outpostArch = activeOutpostRoster
      ? activeOutpostRoster.bossArchetype
      : ownerContinent.id === 'earth'
      ? 'siege'
      : ownerContinent.id === 'air'
      ? 'corsair'
      : settlement.id === 'outpost_rimeblight'
      ? 'rime'
      : settlement.id === 'outpost_gloomwake'
      ? 'general'
      : 'corsair';
    const outpostTier = activeOutpostRoster
      ? activeOutpostRoster.bossTier
      : settlement.id === 'outpost_gloomwake'
      ? 'boss'
      : 'miniboss';
    const bossStats = getEnemyStatsForEncounter(enemyLevel, cp, 'regular');
    setTrialStage({
      id: 6,
      code: 'CAMP',
      name: settlement.name,
      biome: ownerContinent.id === 'air' ? 'spire' : 'shrine',
      element: outpostElement === 'Chaos' ? 'Void' : outpostElement,
      enemyLevel,
      recommendedCp: cp,
      enemyName: activeOutpostRoster
        ? activeOutpostRoster.enemyName
        : settlement.id === 'outpost_gloomwake'
        ? 'Gloomwake Dread-Knight'
        : ownerContinent.id === 'earth'
        ? 'Slag-Cinder Raider'
        : ownerContinent.id === 'air'
        ? 'Stormtalon Sky-Raider'
        : 'Eclipse Shadow-Raider',
      enemyElement: activeOutpostRoster?.enemyElement,
      enemyArchetype: activeOutpostRoster?.enemyArchetype,
      enemyAltName: activeOutpostRoster?.enemyAltName,
      enemyAltElement: activeOutpostRoster?.enemyAltElement,
      enemyAltArchetype: activeOutpostRoster?.enemyAltArchetype,
      eliteName: activeOutpostRoster?.eliteName,
      eliteElement: activeOutpostRoster?.eliteElement,
      eliteArchetype: activeOutpostRoster?.eliteArchetype,
      eliteAltName: activeOutpostRoster?.eliteAltName,
      eliteAltElement: activeOutpostRoster?.eliteAltElement,
      eliteAltArchetype: activeOutpostRoster?.eliteAltArchetype,
      minibossName: activeOutpostRoster?.minibossName,
      minibossElement: activeOutpostRoster?.minibossElement,
      minibossArchetype: activeOutpostRoster?.minibossArchetype,
      bossName: activeOutpostRoster?.bossName ?? settlement.bossName ?? settlement.name,
      enemyHp: bossStats.hp,
      enemyAtk: bossStats.atk,
      goldReward:
        ownerContinent.id === 'air'
          ? Math.round(4000 + Math.max(0, Math.min(1, (cp - 1_600_000) / 5_400_000)) * 18000)
          : Math.max(160, Math.round(cp * 0.012)),
      expReward:
        ownerContinent.id === 'air'
          ? Math.round(20000 + Math.max(0, Math.min(1, (cp - 1_600_000) / 5_400_000)) * 90000)
          : Math.max(320, Math.round(cp * 0.025)),
      shardReward: ownerContinent.id === 'air' ? 22 : 14,
      continentId: ownerContinent.id,
      locationId: settlement.id,
      outpostId: settlement.id,
      liberateNodeId: settlement.id,
      allowExceedActCap: ownerContinent.id === 'air',
      isStoryTrial: ownerContinent.id === 'earth' || ownerContinent.id === 'air',
      wavePreset: activeOutpostRoster
        ? activeOutpostRoster.wavePreset
        : ownerContinent.id === 'earth' || ownerContinent.id === 'air'
        ? 'standard'
        : undefined,
      contractId: settlement.id === 'outpost_ashen_fang' ? 'contract_ashenfang' : undefined,
      encounterLabel: `${settlement.name} Purged! Settlement raids halted.`,
      enemyTier: outpostTier,
      bossTier: outpostTier,
      bossArchetype: outpostArch,
      bossElement: outpostElement,
      isGeneralBoss: settlement.id === 'outpost_gloomwake',
    });
    setActiveTab('portal');
  };

  const handleLiberateNode = (settlement: SettlementDef) => {
    sound.playSkill(state.heroClass);
    const ownerContinent =
      CONTINENTS.find((c) => c.settlements?.some((s) => s.id === settlement.id)) ?? CONTINENTS[0];
    if (ownerContinent.id === 'air') {
      if (settlement.id === 'fallen_aether_crown') {
        handleBattleContinent(ownerContinent);
        return;
      }
      const airGate = getPoiAccessGate(settlement.id, state);
      if (!airGate.unlocked) {
        showToast(`${airGate.requirementLabel} first!`);
        return;
      }
      if (settlement.id === 'cloudrest_isle' || settlement.id === 'zephyr_haven') {
        triggerStoryBeat('act3_iii1_landing');
      } else if (settlement.id === 'azure_quay_city') {
        triggerStoryBeat('act3_azure_quay_pre');
      } else if (settlement.id === 'cloudspire_citadel') {
        triggerStoryBeat('act3_ch2_cloudspire_pre');
      } else if (settlement.id === 'halcyon_crown') {
        triggerStoryBeat('act3_ch3_halcyon_pre');
      } else if (settlement.id === 'solaris_citadel') {
        triggerStoryBeat('act3_solaris_pre');
      } else if (settlement.id === 'tempest_eyrie') {
        triggerStoryBeat('act3_tempest_eyrie_pre');
      }
    }
    setReturnDestination({ tab: 'map', focusedTownId: settlement.id });
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: ownerContinent.id }));
    const earthSubSteps =
      ownerContinent.id === 'earth'
        ? TERRAVO_CAMPAIGN.filter(
            (st) => st.settlementId === settlement.id && st.id !== 'earth_harbinger'
          )
        : [];
    const airSubSteps =
      ownerContinent.id === 'air'
        ? AETHERIS_CAMPAIGN.filter(
            (st) => st.settlementId === settlement.id && st.id !== 'fallen_aether_crown'
          )
        : [];
    const campaignSubSteps = earthSubSteps.length > 0 ? earthSubSteps : airSubSteps;
    const nextSubIdx = campaignSubSteps.findIndex(
      (st) =>
        !state.liberatedNodes.includes(st.id) &&
        !(ownerContinent.id === 'air' && state.liberatedNodes.includes(st.settlementId)) &&
        !state.clearedOutposts.includes(st.id)
    );
    const activeSubStep =
      campaignSubSteps.length > 0
        ? campaignSubSteps[nextSubIdx >= 0 ? nextSubIdx : campaignSubSteps.length - 1]
        : null;
    const isMultiPartSub = campaignSubSteps.length > 1 && Boolean(activeSubStep);
    const isFinalSubpart =
      isMultiPartSub && (nextSubIdx === -1 || nextSubIdx === campaignSubSteps.length - 1);

    const terraLookupId = activeSubStep ? activeSubStep.id : settlement.id;
    const terraRoster =
      ownerContinent.id === 'earth' ? getTerravoraStoryRoster(terraLookupId) : undefined;
    const airRoster =
      ownerContinent.id === 'air'
        ? getAetherisStoryRoster(activeSubStep?.id ?? settlement.id) ??
          getAetherisStoryRoster(settlement.id)
        : undefined;
    const activeNodeRoster = terraRoster ?? airRoster;

    const cp =
      activeSubStep?.recommendedCp ??
      settlement.recommendedCp ??
      (settlement.tier === 'city' ? 1800 : 1050);
    const enemyLevel =
      activeSubStep?.enemyLevel ?? settlement.enemyLevel ?? inferEnemyLevelFromPower(cp);
    const isSolstice = settlement.id === 'solstice_harbor';
    const isReef = settlement.id === 'reef_trade_city';
    const isAir = ownerContinent.id === 'air';
    const nodeElem = activeNodeRoster
      ? activeNodeRoster.bossElement
      : ownerContinent.id === 'earth'
      ? 'Earth'
      : isAir
      ? settlement.id === 'solaris_citadel' || settlement.id === 'sunwind_atoll'
        ? 'Light'
        : 'Air'
      : isSolstice
      ? 'Ash'
      : isReef
      ? 'Blight'
      : settlement.id === 'frostveil_outpost'
      ? 'Void'
      : 'Shadow';
    const nodeTier = activeNodeRoster
      ? activeNodeRoster.bossTier
      : isMultiPartSub && !isFinalSubpart
      ? 'miniboss'
      : settlement.tier === 'city' || settlement.tier === 'capital' || settlement.tier === 'dungeon'
      ? 'boss'
      : 'miniboss';
    const nodeStats = getEnemyStatsForEncounter(enemyLevel, cp, 'regular');
    const nodeArch = activeNodeRoster
      ? activeNodeRoster.bossArchetype
      : ownerContinent.id === 'earth'
      ? isFinalSubpart && (settlement.tier === 'city' || settlement.tier === 'capital')
        ? 'general'
        : 'siege'
      : isAir
      ? settlement.tier === 'capital' || settlement.tier === 'dungeon'
        ? 'general'
        : settlement.id === 'azure_quay_city' ||
          settlement.id === 'cerulean_atoll_city' ||
          settlement.id === 'nimbo_port' ||
          settlement.id === 'zephyr_haven' ||
          settlement.id === 'mist_harbor_isle' ||
          settlement.id === 'tradewind_cay'
        ? 'corsair'
        : settlement.tier === 'city'
        ? 'sentinel'
        : 'beast'
      : isSolstice
      ? 'general'
      : isReef
      ? 'corsair'
      : settlement.id === 'frostveil_outpost'
      ? 'rime'
      : settlement.id === 'lumenbrook'
      ? 'beast'
      : 'corsair';
    const targetName = activeSubStep ? activeSubStep.title : settlement.name;
    const targetBoss =
      isAir && isMultiPartSub && activeSubStep
        ? activeSubStep.bossName
        : activeNodeRoster
        ? activeNodeRoster.bossName
        : activeSubStep
        ? activeSubStep.bossName
        : settlement.bossName ?? `${settlement.name} Warlord`;
    setTrialStage({
      id: cp >= 2800 ? 6 : cp >= 1600 ? 5 : 4,
      code: activeSubStep
        ? activeSubStep.orderLabel
        : settlement.branchLabel
        ? settlement.branchLabel
        : settlement.tier === 'capital'
        ? 'CAP'
        : settlement.tier === 'dungeon'
        ? 'VAULT'
        : settlement.tier === 'city'
        ? 'CITY'
        : 'TOWN',
      name: targetName,
      biome: isAir ? 'spire' : cp >= 2500 ? 'shrine' : 'ruins',
      element: nodeElem,
      enemyLevel,
      allowExceedActCap: isAir,
      recommendedCp: cp,
      isStoryTrial: (ownerContinent.id === 'earth' || isAir) && !settlement.isOptionalBranch,
      wavePreset: activeNodeRoster
        ? activeNodeRoster.wavePreset
        : ownerContinent.id === 'earth' || isAir
        ? isFinalSubpart ||
          settlement.tier === 'city' ||
          settlement.tier === 'capital' ||
          settlement.tier === 'dungeon'
          ? 'city_end'
          : 'standard'
        : undefined,
      enemyName: activeNodeRoster
        ? activeNodeRoster.enemyName
        : ownerContinent.id === 'earth'
        ? 'Sandstone Skirmisher'
        : isAir
        ? settlement.tier === 'dungeon'
          ? 'Squall-Wing Zealot'
          : 'Aetheris Gale-Sentinel'
        : settlement.tier === 'city'
        ? 'Abyssal Vanguard'
        : 'Darkness Occupier',
      enemyElement: activeNodeRoster?.enemyElement ?? (isAir ? 'Air' : undefined),
      enemyArchetype: activeNodeRoster?.enemyArchetype ?? (isAir ? 'corsair' : undefined),
      enemyAltName: activeNodeRoster?.enemyAltName,
      enemyAltElement: activeNodeRoster?.enemyAltElement,
      enemyAltArchetype: activeNodeRoster?.enemyAltArchetype,
      eliteName: activeNodeRoster?.eliteName ?? (isAir ? 'Cloudspire Sky-Warden' : undefined),
      eliteElement: activeNodeRoster?.eliteElement ?? (isAir ? nodeElem : undefined),
      eliteArchetype: activeNodeRoster?.eliteArchetype ?? (isAir ? 'sentinel' : undefined),
      eliteAltName: activeNodeRoster?.eliteAltName,
      eliteAltElement: activeNodeRoster?.eliteAltElement,
      eliteAltArchetype: activeNodeRoster?.eliteAltArchetype,
      minibossName:
        activeNodeRoster?.minibossName ??
        (isAir && (settlement.tier === 'city' || settlement.tier === 'capital' || settlement.tier === 'dungeon')
          ? 'Storm-Wing Lieutenant'
          : undefined),
      minibossElement: activeNodeRoster?.minibossElement ?? (isAir ? nodeElem : undefined),
      minibossArchetype: activeNodeRoster?.minibossArchetype ?? (isAir ? 'sentinel' : undefined),
      bossName: targetBoss,
      enemyHp: isAir ? Math.round(nodeStats.hp * 1.18) : nodeStats.hp,
      enemyAtk: isAir ? Math.round(nodeStats.atk * 1.12) : nodeStats.atk,
      goldReward: isAir
        ? Math.round(2800 + Math.max(0, Math.min(1, (cp - 1_600_000) / 5_400_000)) * 25200)
        : Math.max(32, Math.round(cp * 0.04)),
      expReward:
        ownerContinent.id === 'earth'
          ? Math.round(1800 + Math.max(0, Math.min(1, (cp - 40000) / 310000)) * 5700)
          : isAir
          ? Math.round(14000 + Math.max(0, Math.min(1, (cp - 1_600_000) / 5_400_000)) * 116000)
          : Math.max(42, Math.round(cp * 0.05)),
      shardReward: isAir
        ? Math.round(12 + Math.max(0, Math.min(1, (cp - 1_600_000) / 5_400_000)) * 14)
        : settlement.tier === 'city' || settlement.tier === 'capital'
        ? 8
        : 5,
      continentId: ownerContinent.id,
      locationId: settlement.id,
      liberateNodeId: activeSubStep ? activeSubStep.id : settlement.id,
      liberateOnClearId: isMultiPartSub && isFinalSubpart ? settlement.id : undefined,
      encounterLabel:
        isMultiPartSub && !isFinalSubpart
          ? `${targetName} Cleared! (${(nextSubIdx >= 0 ? nextSubIdx : 0) + 1}/${campaignSubSteps.length})`
          : `${settlement.name} Liberated!`,
      enemyTier: nodeTier,
      bossTier: nodeTier,
      bossArchetype: nodeArch,
      bossElement: nodeElem,
      isGeneralBoss: isSolstice,
    });
    setActiveTab('portal');
  };

  const handleReadLore = (settlement: SettlementDef) => {
    const gate = getPoiAccessGate(settlement.id, state);
    if (!gate.unlocked) {
      showToast(`Clear ${gate.requirementLabel} first!`);
      return;
    }
    if (state.discoveredLore.includes(settlement.id)) return;
    const matKey = getPoiPromoMaterial(settlement.id);
    const matName = PELAGOS_PROMO_MATERIALS[matKey].name;
    sound.playUpgrade();
    setState((prev) => ({
      ...applyExpAndRewards(prev, 450, 300, 12),
      skillEssence: prev.skillEssence + 15,
      prayerSeals: prev.prayerSeals + 1,
      materials: {
        ...prev.materials,
        refinedOre: prev.materials.refinedOre + 6,
        astralOre: prev.materials.astralOre + 5,
        [matKey]: (prev.materials[matKey] ?? 0) + 5,
      },
      discoveredLore: [...prev.discoveredLore, settlement.id],
    }));
    const items: Array<{ kind: ResourceKind; label: string }> = [
      { kind: 'gold', label: '+450' },
      { kind: matKey, label: '+5' },
      { kind: 'astralOre', label: '+5' },
      { kind: 'skillEssence', label: '+15' },
      { kind: 'starShards', label: '+12' },
      { kind: 'prayerSeals', label: '+1' },
    ];
    showLootBanner('Chronicle Discovered!', items, matName);
  };

  const handleDefendPrologue = () => {
    sound.playSkill(state.heroClass);
    setReturnDestination({ tab: 'map', focusedTownId: 'valenport' });
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: 'water' }));
    const cp = 2800;
    const prologueStats = getEnemyStatsForEncounter(10, cp, 'regular');
    setTrialStage({
      id: 3,
      code: 'PRLG',
      name: 'Valenport Siege',
      biome: 'ruins',
      element: 'Ash',
      enemyLevel: 10,
      recommendedCp: cp,
      enemyName: 'Darkness Siegebreaker',
      bossName: 'The Siegebreaker',
      enemyHp: prologueStats.hp,
      enemyAtk: prologueStats.atk,
      goldReward: 120,
      expReward: 180,
      shardReward: 8,
      continentId: 'water',
      locationId: 'valenport',
      liberateNodeId: 'valenport_prologue',
      encounterLabel: 'Valenport Defended!',
      enemyTier: 'miniboss',
      bossTier: 'miniboss',
      bossArchetype: 'siege',
      bossElement: 'Ash',
    });
    setActiveTab('portal');
  };

  const handleEnterCathedralFloor = (floor: number) => {
    const highest = state.cathedralHighestFloor ?? 0;
    if (highest >= CATHEDRAL_TOTAL_FLOORS) {
      showToast('All 100 Cathedral floors cleared!');
      return;
    }
    const activeFloor = highest + 1;
    if (floor !== activeFloor) {
      showToast(
        floor <= highest
          ? `Floor ${floor} already cleared (one-time only)`
          : `Clear Floor ${activeFloor} first!`
      );
      return;
    }
    sound.playSkill(state.heroClass);
    const originTab: NavTab =
      activeTab === 'portal' ? (returnDestRef.current?.tab ?? 'arena') : activeTab;
    setReturnDestination({
      tab: originTab,
      trialsSection: originTab === 'arena' ? 'directory' : undefined,
      openCathedral: true,
    });
    setCathedralModalOpen(false);
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: 'water' }));
    setTrialStage({
      ...createCathedralStageDef(floor),
      continentId: 'water',
    });
    setActiveTab('portal');
  };

  const handleSweepMaterialDungeon = (stage: StageDef) => {
    const today = getTodayDayKey();
    const usedToday =
      state.materialSweepsDay === today ? state.materialSweepsUsedToday ?? 0 : 0;
    const isEnergySweep = usedToday >= MAX_MATERIAL_SWEEPS_PER_DAY;
    if (isEnergySweep && (state.energy ?? 0) < 30) {
      showToast(`Free sweeps used (${MAX_MATERIAL_SWEEPS_PER_DAY}/${MAX_MATERIAL_SWEEPS_PER_DAY}) · Need 30⚡`);
      return;
    }
    if (!(state.clearedMaterialDungeons ?? []).includes(stage.id)) {
      showToast(`Clear ${stage.name} manually once to unlock Sweep!`);
      return;
    }
    const goldGain = Math.round(stage.goldReward * 1.4);
    const expGain = stage.expReward;
    const shardGain = stage.shardReward;
    const woodGain = stage.woodReward ?? 0;
    const stoneGain = stage.stoneReward ?? 0;
    const stageEnemyLv = stage.enemyLevel ?? inferEnemyLevelFromPower(stage.recommendedCp);
    const dewGain = isPrologueCleared(state)
      ? stageEnemyLv >= 18
        ? 2
        : 1
      : 0;
    const ingKey = resolveStagePotionIngredientKey({
      stageId: stage.id,
      locationId: stage.locationId,
      biome: stage.biome,
      enemyLevel: stageEnemyLv,
      recommendedCp: stage.recommendedCp,
    });
    const ingGain = stageEnemyLv >= 18 ? 2 : 1;
    sound.playUpgrade();
    setState((prev) => {
      const updated = applyExpAndRewards(prev, goldGain, expGain, shardGain);
      const curUsed =
        prev.materialSweepsDay === today ? prev.materialSweepsUsedToday ?? 0 : 0;
      const useEnergy = curUsed >= MAX_MATERIAL_SWEEPS_PER_DAY;
      return {
        ...updated,
        ...addDailyProgress(prev, { material_clears: 1 }),
        energy: useEnergy ? Math.max(0, (prev.energy ?? 0) - 30) : prev.energy ?? 0,
        materials: {
          ...updated.materials,
          wood: (updated.materials.wood ?? 0) + woodGain,
          stone: (updated.materials.stone ?? 0) + stoneGain,
          spiritDew: (updated.materials.spiritDew ?? 0) + dewGain,
          [ingKey]: (updated.materials[ingKey] ?? 0) + ingGain,
        },
        materialSweepsDay: today,
        materialSweepsUsedToday: useEnergy ? curUsed : curUsed + 1,
      };
    });
    const items: Array<{ kind: ResourceKind; label: string }> = [
      { kind: 'gold', label: `+${goldGain}` },
    ];
    if (woodGain > 0) items.push({ kind: 'wood', label: `+${woodGain}` });
    if (stoneGain > 0) items.push({ kind: 'stone', label: `+${stoneGain}` });
    if (dewGain > 0) items.push({ kind: 'spiritDew', label: `+${dewGain}` });
    items.push({ kind: ingKey, label: `+${ingGain}` });
    showLootBanner(
      isEnergySweep
        ? `Swept ${stage.name} (-30⚡)`
        : `Swept ${stage.name} (${usedToday + 1}/${MAX_MATERIAL_SWEEPS_PER_DAY})`,
      items
    );
  };

  const handleGatherMaterial = (
    stage: StageDef,
    kind: 'wood' | 'stone',
    requestedCount: 1 | 5,
    currentNode?: ActiveGatherNode
  ): GatherSwingOutcome | null => {
    const today = getTodayDayKey();
    const isSameDay = state.gatherToolsDay === today;
    const rawUses =
      kind === 'wood'
        ? state.axeUsesRemaining ?? MAX_GATHER_TOOL_USES
        : state.pickaxeUsesRemaining ?? MAX_GATHER_TOOL_USES;
    const curUses = isSameDay ? Math.max(0, rawUses) : MAX_GATHER_TOOL_USES;
    const toolLabel = kind === 'wood' ? "Woodcutter's Axe" : "Miner's Pickaxe";
    if (curUses <= 0) {
      showToast(`${toolLabel} is out of uses! Refill with Energy or return tomorrow.`);
      return null;
    }

    const source = getActiveGatherSource(state, kind);
    const swings = Math.min(requestedCount, curUses);
    const targetStageId = source.stage.id || stage.id;
    let activeNode: ActiveGatherNode = currentNode ?? rollNextGatherNode(kind, source.act);

    let totalMat = 0;
    let totalGold = 0;
    let oreGain = 0;
    let refinedOreGain = 0;
    let astralOreGain = 0;
    let relicDustGain = 0;
    let skillEssenceGain = 0;
    let nodesBroken = 0;
    const destroyedLabels: string[] = [];

    for (let i = 0; i < swings; i++) {
      const variant = getGatherNodeVariant(activeNode.type);
      // Normal per-swing yield
      totalMat += Math.max(1, Math.round(source.baseYield * variant.yieldMult));
      totalGold += Math.max(10, Math.round(source.baseGold * variant.yieldMult));

      if (kind === 'wood') {
        if (Math.random() < source.relicDustChance) {
          relicDustGain += source.relicDustQty;
        }
        if (Math.random() < source.skillEssenceChance) {
          skillEssenceGain += source.skillEssenceQty;
        }
      } else {
        // Stone nodes with visible ore veins drop bonus ore even on regular hits
        oreGain += source.orePerHit + (variant.hitOreBonus ?? 0);
        if (Math.random() < source.refinedOreChance) {
          refinedOreGain += 1;
        }
        if (Math.random() < source.astralOreChance) {
          astralOreGain += 1;
        }
      }

      // Deal 1 chop/mine damage to the active tree/boulder
      activeNode = { ...activeNode, hp: activeNode.hp - 1 };

      // DESTROYED! Grant huge break burst + guaranteed visible special drops, then spawn a fresh node!
      if (activeNode.hp <= 0) {
        nodesBroken += 1;
        destroyedLabels.push(variant.label);
        totalMat += Math.max(2, Math.round(source.baseYield * variant.breakWoodStoneMult));
        totalGold += Math.max(25, Math.round(source.baseGold * variant.breakGoldMult));

        if (kind === 'wood') {
          if (variant.hasRelicDust) {
            relicDustGain += (variant.breakRelicDustBase ?? 1) + (source.act - 1);
          }
          if (variant.hasEssenceSap) {
            skillEssenceGain += (variant.breakEssenceBase ?? 1) + (source.act - 1);
          }
        } else {
          if (variant.hasOre) {
            oreGain += (variant.breakOreBase ?? 2) + (source.act - 1) * 2;
          } else {
            oreGain += source.orePerBreak;
          }
          if (variant.hasRefinedOre) {
            refinedOreGain += (variant.breakRefinedBase ?? 1) + (source.act === 3 ? 1 : 0);
          }
          if (variant.hasAstralOre) {
            astralOreGain += (variant.breakAstralBase ?? 1) + (source.act === 3 ? 1 : 0);
          }
        }

        // Replace destroyed tree/rock with a brand-new randomly sized & typed node!
        activeNode = rollNextGatherNode(kind, source.act, activeNode.type);
      }
    }

    const woodGain = kind === 'wood' ? totalMat : 0;
    const stoneGain = kind === 'stone' ? totalMat : 0;
    const isNewClear = !(state.clearedMaterialDungeons ?? []).includes(targetStageId);

    if (astralOreGain > 0 || nodesBroken > 0) {
      sound.playHit(true);
    } else {
      sound.playHit(false);
    }

    setState((prev) => {
      const prevSameDay = prev.gatherToolsDay === today;
      const prevAxe = prevSameDay
        ? Math.max(0, prev.axeUsesRemaining ?? MAX_GATHER_TOOL_USES)
        : MAX_GATHER_TOOL_USES;
      const prevPick = prevSameDay
        ? Math.max(0, prev.pickaxeUsesRemaining ?? MAX_GATHER_TOOL_USES)
        : MAX_GATHER_TOOL_USES;
      const prevCleared = prev.clearedMaterialDungeons ?? [];
      const nextCleared = prevCleared.includes(targetStageId)
        ? prevCleared
        : [...prevCleared, targetStageId];
      const dailyPatch =
        nodesBroken > 0 ? addDailyProgress(prev, { material_clears: nodesBroken }) : {};

      return {
        ...prev,
        ...dailyPatch,
        gold: prev.gold + totalGold,
        skillEssence: (prev.skillEssence ?? 0) + skillEssenceGain,
        relicDust: (prev.relicDust ?? 0) + relicDustGain,
        clearedMaterialDungeons: nextCleared,
        gatherToolsDay: today,
        axeUsesRemaining: kind === 'wood' ? Math.max(0, prevAxe - swings) : prevAxe,
        pickaxeUsesRemaining: kind === 'stone' ? Math.max(0, prevPick - swings) : prevPick,
        materials: {
          ...prev.materials,
          wood: (prev.materials.wood ?? 0) + woodGain,
          stone: (prev.materials.stone ?? 0) + stoneGain,
          ore: (prev.materials.ore ?? 0) + oreGain,
          refinedOre: (prev.materials.refinedOre ?? 0) + refinedOreGain,
          astralOre: (prev.materials.astralOre ?? 0) + astralOreGain,
        },
      };
    });

    if (astralOreGain > 0) {
      showToast(`Rare strike! Found +${astralOreGain} Astral Ore in ${source.name}!`);
    } else if (isNewClear) {
      showToast(`Logged ${source.name} in your Codex!`);
    }

    return {
      swings,
      woodGain,
      stoneGain,
      goldGain: totalGold,
      oreGain,
      refinedOreGain,
      astralOreGain,
      relicDustGain,
      skillEssenceGain,
      bonusTriggers: nodesBroken,
      nodesBroken,
      destroyedLabels,
      nextNode: activeNode,
      isNewClear,
    };
  };

  const handleRefillGatherTool = (kind: 'wood' | 'stone'): boolean => {
    const today = getTodayDayKey();
    const isSameDay = state.gatherToolsDay === today;
    const rawUses =
      kind === 'wood'
        ? state.axeUsesRemaining ?? MAX_GATHER_TOOL_USES
        : state.pickaxeUsesRemaining ?? MAX_GATHER_TOOL_USES;
    const curUses = isSameDay ? Math.max(0, rawUses) : MAX_GATHER_TOOL_USES;
    const toolLabel = kind === 'wood' ? "Woodcutter's Axe" : "Miner's Pickaxe";

    if (curUses >= MAX_GATHER_TOOL_USES) {
      showToast(`${toolLabel} is already at full durability.`);
      return false;
    }
    if ((state.energy ?? 0) < GATHER_REFILL_ENERGY_COST) {
      showToast(`Need ${GATHER_REFILL_ENERGY_COST} Energy to sharpen ${toolLabel}.`);
      return false;
    }

    const nextUses = Math.min(MAX_GATHER_TOOL_USES, curUses + GATHER_REFILL_USES_GAIN);
    sound.playUpgrade();
    setState((prev) => {
      const prevSameDay = prev.gatherToolsDay === today;
      const prevAxe = prevSameDay
        ? Math.max(0, prev.axeUsesRemaining ?? MAX_GATHER_TOOL_USES)
        : MAX_GATHER_TOOL_USES;
      const prevPick = prevSameDay
        ? Math.max(0, prev.pickaxeUsesRemaining ?? MAX_GATHER_TOOL_USES)
        : MAX_GATHER_TOOL_USES;
      return {
        ...prev,
        energy: Math.max(0, (prev.energy ?? 0) - GATHER_REFILL_ENERGY_COST),
        gatherToolsDay: today,
        axeUsesRemaining:
          kind === 'wood'
            ? Math.min(MAX_GATHER_TOOL_USES, prevAxe + GATHER_REFILL_USES_GAIN)
            : prevAxe,
        pickaxeUsesRemaining:
          kind === 'stone'
            ? Math.min(MAX_GATHER_TOOL_USES, prevPick + GATHER_REFILL_USES_GAIN)
            : prevPick,
      };
    });
    showToast(`${toolLabel} restored to ${nextUses}/${MAX_GATHER_TOOL_USES} uses!`);
    return true;
  };

  const handleClaimCathedralGoal = (floor: number) => {
    const clickedGoal = CATHEDRAL_GOALS.find((g) => g.floor === floor);
    if (!clickedGoal) return;
    const highestFloor = state.cathedralHighestFloor ?? 0;
    if (highestFloor < floor) {
      showToast(`Clear Floor ${floor} first!`);
      return;
    }
    const alreadyClaimed = state.cathedralClaimedGoals ?? [];
    if (alreadyClaimed.includes(floor)) return;

    const claimableGoals = CATHEDRAL_GOALS.filter(
      (g) => highestFloor >= g.floor && !alreadyClaimed.includes(g.floor)
    );
    if (claimableGoals.length === 0) return;

    const totalGold = claimableGoals.reduce((s, g) => s + g.gold, 0);
    const totalShards = claimableGoals.reduce((s, g) => s + g.shards, 0);
    const totalSeals = claimableGoals.reduce((s, g) => s + g.seals, 0);
    const totalEssence = claimableGoals.reduce((s, g) => s + g.essence, 0);
    const totalOre = claimableGoals.reduce((s, g) => s + g.ore, 0);
    const totalRefinedOre = claimableGoals.reduce((s, g) => s + g.refinedOre, 0);
    const totalAstralOre = claimableGoals.reduce((s, g) => s + g.astralOre, 0);
    const totalSpiritDew = claimableGoals.reduce((s, g) => s + (g.spiritDew ?? 0), 0);
    const totalSoulFruit = claimableGoals.reduce((s, g) => s + (g.soulFruit ?? 0), 0);
    const totalRerollCrystals = claimableGoals.reduce((s, g) => s + (g.rerollCrystals ?? 0), 0);
    const totalLockstones = claimableGoals.reduce((s, g) => s + (g.lockstones ?? 0), 0);

    sound.playUpgrade();
    setState((prev) => {
      const prevClaimed = prev.cathedralClaimedGoals ?? [];
      const toClaim = claimableGoals.filter((g) => !prevClaimed.includes(g.floor));
      if (toClaim.length === 0) return prev;
      const updated = applyExpAndRewards(prev, totalGold, 0, totalShards);
      return {
        ...updated,
        prayerSeals: updated.prayerSeals + totalSeals,
        skillEssence: updated.skillEssence + totalEssence,
        rerollTokens: (updated.rerollTokens ?? 0) + totalRerollCrystals,
        lockTokens: (updated.lockTokens ?? 0) + totalLockstones,
        materials: {
          ...updated.materials,
          ore: updated.materials.ore + totalOre,
          refinedOre: updated.materials.refinedOre + totalRefinedOre,
          astralOre: (updated.materials.astralOre ?? 0) + totalAstralOre,
          spiritDew: (updated.materials.spiritDew ?? 0) + totalSpiritDew,
          soulFruit: (updated.materials.soulFruit ?? 0) + totalSoulFruit,
        },
        cathedralClaimedGoals: [...prevClaimed, ...toClaim.map((g) => g.floor)],
      };
    });

    const goalItems: Array<{ kind: ResourceKind; label: string }> = [
      { kind: 'gold', label: `+${formatCompact(totalGold)}` },
      { kind: 'ore', label: `+${totalOre}` },
      { kind: 'starShards', label: `+${totalShards}` },
      { kind: 'prayerSeals', label: `+${totalSeals}` },
    ];
    if (totalRefinedOre > 0) goalItems.push({ kind: 'refinedOre', label: `+${totalRefinedOre}` });
    if (totalAstralOre > 0) goalItems.push({ kind: 'astralOre', label: `+${totalAstralOre}` });
    if (totalSpiritDew > 0) goalItems.push({ kind: 'spiritDew', label: `+${totalSpiritDew}` });
    if (totalSoulFruit > 0) goalItems.push({ kind: 'soulFruit', label: `+${totalSoulFruit}` });
    if (totalRerollCrystals > 0) {
      goalItems.push({ kind: 'rerollCrystal', label: `+${totalRerollCrystals}` });
    }
    if (totalLockstones > 0) {
      goalItems.push({ kind: 'lockstone', label: `+${totalLockstones}` });
    }
    showLootBanner(
      claimableGoals.length === 1
        ? `Cathedral Goal F${floor} Claimed`
        : `Claimed ${claimableGoals.length} Cathedral Goals!`,
      goalItems
    );
  };

  const handleToggleCathedralAutoClimb = () => {
    sound.playClick();
    setState((prev) => ({
      ...prev,
      cathedralAutoClimb: !(prev.cathedralAutoClimb ?? false),
    }));
  };

  const handleEnterMinesSubFloor = (subFloor: number) => {
    if (!hasTerravoraUnlocked(state)) {
      showToast('Terravora remains sealed beyond the storm-wall.');
      return;
    }
    const highest = state.minesHighestSubFloor ?? 0;
    if (highest >= MINES_TOTAL_SUBFLOORS) {
      showToast('All 100 Mining Strata cleared!');
      return;
    }
    const activeDepth = highest + 1;
    if (subFloor !== activeDepth) {
      showToast(
        subFloor <= highest
          ? `Sub-${subFloor} already cleared (single-clear only)`
          : `Clear Sub-${activeDepth} first!`
      );
      return;
    }
    sound.playSkill(state.heroClass);
    const originTab: NavTab =
      activeTab === 'portal' ? (returnDestRef.current?.tab ?? 'arena') : activeTab;
    setReturnDestination({
      tab: originTab,
      trialsSection: originTab === 'arena' ? 'directory' : undefined,
      openMines: true,
    });
    setMinesModalOpen(false);
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: 'earth' }));
    setTrialStage(createMinesStageDef(subFloor));
    setActiveTab('portal');
  };

  const handleEnterSkyPagodaTier = (tier: number) => {
    const highest = state.skyPagodaHighestTier ?? 0;
    if (highest >= SKY_PAGODA_TOTAL_TIERS) {
      showToast('All 100 Sky Pagoda Tiers cleared!');
      return;
    }
    const activeTier = highest + 1;
    if (tier !== activeTier) {
      showToast(
        tier <= highest
          ? `Tier ${tier} already cleared (single-clear only)`
          : `Clear Tier ${activeTier} first!`
      );
      return;
    }
    sound.playSkill(state.heroClass);
    const originTab: NavTab =
      activeTab === 'portal' ? (returnDestRef.current?.tab ?? 'arena') : activeTab;
    setReturnDestination({
      tab: originTab,
      trialsSection: originTab === 'arena' ? 'directory' : undefined,
    });
    setSkyPagodaModalOpen(false);
    setMapExpanded(false);
    setState((prev) => ({
      ...prev,
      currentContinentId: 'air',
      skyPagodaHighestTier: Math.max(prev.skyPagodaHighestTier ?? 0, tier - 1),
    }));
    setTrialStage(buildSkyPagodaStageDef(tier));
    setActiveTab('portal');
  };

  const handleClaimSkyPagodaGoal = (tier: number) => {
    const clickedGoal = SKY_PAGODA_GOALS.find((g) => g.tier === tier);
    if (!clickedGoal) return;
    const highest = state.skyPagodaHighestTier ?? 0;
    if (highest < tier) {
      showToast(`Clear Tier ${tier} first!`);
      return;
    }
    const alreadyClaimed = state.skyPagodaClaimedGoals ?? [];
    if (alreadyClaimed.includes(tier)) return;

    const claimableGoals = SKY_PAGODA_GOALS.filter(
      (g) => highest >= g.tier && !alreadyClaimed.includes(g.tier)
    );
    if (claimableGoals.length === 0) return;

    const totalGold = claimableGoals.reduce((s, g) => s + g.gold, 0);
    const totalShards = claimableGoals.reduce((s, g) => s + g.shards, 0);
    const totalReroll = claimableGoals.reduce((s, g) => s + g.rerollCrystals, 0);
    const totalLockstones = claimableGoals.reduce((s, g) => s + g.lockstones, 0);
    const totalSpiritDew = claimableGoals.reduce((s, g) => s + g.spiritDew, 0);
    const totalAbyssalPrisms = claimableGoals.reduce((s, g) => s + g.abyssalPrisms, 0);
    const totalRelicDust = claimableGoals.reduce((s, g) => s + g.relicDust, 0);
    const totalSpecialSeals = claimableGoals.reduce((s, g) => s + g.specialSeals, 0);

    sound.playUpgrade();
    setState((prev) => {
      const prevClaimed = prev.skyPagodaClaimedGoals ?? [];
      const toClaim = claimableGoals.filter((g) => !prevClaimed.includes(g.tier));
      if (toClaim.length === 0) return prev;
      return {
        ...prev,
        gold: prev.gold + totalGold,
        starShards: prev.starShards + totalShards,
        rerollTokens: (prev.rerollTokens ?? 0) + totalReroll,
        lockTokens: (prev.lockTokens ?? 0) + totalLockstones,
        materials: {
          ...prev.materials,
          spiritDew: (prev.materials.spiritDew ?? 0) + totalSpiritDew,
          abyssalPrism: (prev.materials.abyssalPrism ?? 0) + totalAbyssalPrisms,
        },
        relicDust: (prev.relicDust ?? 0) + totalRelicDust,
        specialPrayerSeals: (prev.specialPrayerSeals ?? 0) + totalSpecialSeals,
        skyPagodaClaimedGoals: [...prevClaimed, ...toClaim.map((g) => g.tier)],
      };
    });
    showToast(
      claimableGoals.length === 1
        ? `Claimed Sky Pagoda Tier ${tier} Goal!`
        : `Claimed ${claimableGoals.length} Sky Pagoda Goals!`
    );
  };

  const handleToggleSkyPagodaAutoClimb = () => {
    setState((prev) => ({ ...prev, skyPagodaAutoClimb: !prev.skyPagodaAutoClimb }));
  };

  const handleClaimMinesGoal = (subFloor: number) => {
    const clickedGoal = MINES_GOALS.find((g) => g.subFloor === subFloor);
    if (!clickedGoal) return;
    const highestSub = state.minesHighestSubFloor ?? 0;
    if (highestSub < subFloor) {
      showToast(`Clear Sub-${subFloor} first!`);
      return;
    }
    const alreadyClaimed = state.minesClaimedGoals ?? [];
    if (alreadyClaimed.includes(subFloor)) return;

    const claimableGoals = MINES_GOALS.filter(
      (g) => highestSub >= g.subFloor && !alreadyClaimed.includes(g.subFloor)
    );
    if (claimableGoals.length === 0) return;

    const totals = new Map<ResourceKind, number>();
    for (const g of claimableGoals) {
      for (const r of g.rewards) {
        totals.set(r.kind, (totals.get(r.kind) ?? 0) + r.count);
      }
    }
    const getAmt = (k: ResourceKind) => totals.get(k) ?? 0;

    sound.playUpgrade();
    setState((prev) => {
      const prevClaimed = prev.minesClaimedGoals ?? [];
      const toClaim = claimableGoals.filter((g) => !prevClaimed.includes(g.subFloor));
      if (toClaim.length === 0) return prev;
      const updated = applyExpAndRewards(prev, getAmt('gold'), 0, getAmt('starShards'));
      return {
        ...updated,
        prayerSeals: updated.prayerSeals + getAmt('prayerSeals'),
        skillEssence: updated.skillEssence + getAmt('skillEssence'),
        lockTokens: (prev.lockTokens ?? 0) + getAmt('lockstone'),
        rerollTokens: (prev.rerollTokens ?? 0) + getAmt('rerollCrystal'),
        materials: {
          ...updated.materials,
          stone: (updated.materials.stone ?? 0) + getAmt('stone'),
          ore: updated.materials.ore + getAmt('ore'),
          refinedOre: updated.materials.refinedOre + getAmt('refinedOre'),
          astralOre: (updated.materials.astralOre ?? 0) + getAmt('astralOre'),
        },
        minesClaimedGoals: [...prevClaimed, ...toClaim.map((g) => g.subFloor)],
      };
    });

    const items: Array<{ kind: ResourceKind; label: string }> = Array.from(totals.entries()).map(
      ([kind, count]) => ({
        kind,
        label: `+${formatCompact(count)}`,
      })
    );
    showLootBanner(
      claimableGoals.length === 1
        ? `Mines Goal Sub-${subFloor} Claimed`
        : `Claimed ${claimableGoals.length} Mines Goals!`,
      items
    );
  };

  const handleToggleMinesAutoClimb = () => {
    sound.playClick();
    setState((prev) => ({
      ...prev,
      minesAutoClimb: !(prev.minesAutoClimb ?? false),
    }));
  };

  const handleRepairGorgeBridge = (settlement: SettlementDef) => {
    const gate = getPoiAccessGate(settlement.id, state);
    if (!gate.unlocked) {
      showToast(`Clear ${gate.requirementLabel} first!`);
      return;
    }
    if ((state.repairedBridges ?? []).includes('quarry_gorge_span')) {
      showToast('Quarry Gorge Bridge already repaired!');
      return;
    }
    if ((state.materials.stone ?? 0) < 25 || state.materials.ore < 20 || state.gold < 1500) {
      showToast('Need 25 Stone, 20 Ore & 1,500G to repair bridge');
      return;
    }
    sound.playUpgrade();
    setState((prev) => ({
      ...applyExpAndRewards(prev, 0, 2500, 12),
      gold: prev.gold - 1500,
      materials: {
        ...prev.materials,
        stone: Math.max(0, (prev.materials.stone ?? 0) - 25),
        ore: Math.max(0, prev.materials.ore - 20),
      },
      repairedBridges: Array.from(new Set([...(prev.repairedBridges ?? []), 'quarry_gorge_span'])),
      liberatedNodes: Array.from(new Set([...prev.liberatedNodes, 'quarry_gorge_span'])),
    }));
    showLootBanner(
      'Quarry Gorge Bridge Repaired!',
      [
        { kind: 'starShards', label: '+12' },
        { kind: 'gold', label: '+8% Wagon Supply' },
      ],
      'Supply Wagon income & Quarry Crossing expanded'
    );
  };

  const handleUseEarthForgeAltar = (settlement: SettlementDef) => {
    const gate = getPoiAccessGate(settlement.id, state);
    if (!gate.unlocked) {
      showToast(`Clear ${gate.requirementLabel} first!`);
      return;
    }
    if ((state.materials.stone ?? 0) < 20 || state.materials.ore < 15 || state.gold < 1200) {
      showToast('Need 20 Stone, 15 Ore & 1,200G for Earthforge Blessing');
      return;
    }
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: prev.gold - 1200,
      materials: {
        ...prev.materials,
        stone: Math.max(0, (prev.materials.stone ?? 0) - 20),
        ore: Math.max(0, prev.materials.ore - 15),
        refinedOre: prev.materials.refinedOre + 4,
        astralOre: (prev.materials.astralOre ?? 0) + 1,
      },
      earthBlessing: {
        name: 'Earthforge Bastion Blessing',
        atkPct: 16,
        defPct: 22,
        battlesRemaining: 12,
      },
    }));
    showLootBanner(
      'Earthforge Altar Blessing',
      [
        { kind: 'refinedOre', label: '+4' },
        { kind: 'astralOre', label: '+1' },
      ],
      '+16% ATK & +22% DEF for 12 battles'
    );
  };

  const handleUseAetherForgeAltar = (settlement: SettlementDef) => {
    const gate = getPoiAccessGate(settlement.id, state);
    if (!gate.unlocked) {
      showToast(`Clear ${gate.requirementLabel} first!`);
      return;
    }
    if (
      (state.materials.refinedOre ?? 0) < 20 ||
      (state.materials.astralOre ?? 0) < 6 ||
      state.gold < 4500
    ) {
      showToast('Need 20 Refined Ore, 6 Astral Ore & 4,500G for Aetherforge Blessing');
      return;
    }
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: prev.gold - 4500,
      materials: {
        ...prev.materials,
        refinedOre: Math.max(0, (prev.materials.refinedOre ?? 0) - 20),
        astralOre: Math.max(0, (prev.materials.astralOre ?? 0) - 6),
      },
      earthBlessing: {
        name: 'Aetherforge Gale Blessing',
        atkPct: 24,
        defPct: 28,
        battlesRemaining: 12,
      },
    }));
    showLootBanner(
      'Aetherforge Gale Blessing',
      [{ kind: 'skillEssence', label: '12 Battles' }],
      '+24% ATK & +28% DEF for 12 battles'
    );
  };

  const handleCraftFrostspireLegendary = () => {
    const crests = state.frostspireCrests ?? 0;
    if (crests < 10) {
      showToast('Need 10 Frostspire Crests!');
      return;
    }
    const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
    const slot = slots[Math.floor(Math.random() * slots.length)];
    const forged = createGearItem(slot, 'legendary', 1, state.heroClass, 1, 30);
    sound.playUpgrade();
    setState((prev) => {
      const gearOutcome = processIncomingGear(prev, [forged]);
      return {
        ...prev,
        frostspireCrests: Math.max(0, (prev.frostspireCrests ?? 0) - 10),
        starShards: prev.starShards + gearOutcome.shardGain,
        materials: {
          ...prev.materials,
          ore: prev.materials.ore + gearOutcome.oreGain,
          refinedOre: prev.materials.refinedOre + gearOutcome.refinedOreGain,
        },
        inventory: gearOutcome.inventory,
        codexGear: Array.from(new Set([...(prev.codexGear ?? []), ...gearOutcome.codexTokens])),
      };
    });
    showToast(`Forged T1 Legendary: ${forged.name} (Lv.${forged.gearLevel ?? 30})!`);
  };

  const handleForgeSetGearFromShards = (
    setId: string,
    slot: EquipSlot,
    classVariant: HeroClassId
  ) => {
    const curShards = state.gearSetShards?.[setId] ?? 0;
    if (curShards < GEAR_SHARD_CRAFT_COST) {
      showToast(
        `Need ${GEAR_SHARD_CRAFT_COST} ${getGearSetDisplayName(setId)} Shards (have ${curShards}).`
      );
      return;
    }
    const forged = createGearItemFromSet(setId, slot, classVariant);
    if (!forged) {
      showToast('Could not locate gear template for that set.');
      return;
    }
    sound.playUpgrade();
    setState((prev) => {
      const nextShards = { ...(prev.gearSetShards ?? {}) };
      nextShards[setId] = Math.max(0, (nextShards[setId] ?? 0) - GEAR_SHARD_CRAFT_COST);
      return {
        ...prev,
        gearSetShards: nextShards,
        inventory: [forged, ...prev.inventory.filter((g) => g.uid !== forged.uid)].slice(0, 40),
        codexGear: Array.from(
          new Set([...(prev.codexGear ?? []), ...resolveGearCodexTokens(forged)])
        ),
      };
    });
    showToast(
      `Forged [${RARITY_CONFIG[forged.rarity].label}] ${forged.name} from ${GEAR_SHARD_CRAFT_COST} ${getGearSetDisplayName(setId)} Shards!`
    );
  };

  const handleHighRiskDungeonGear = useCallback(
    (item: GearItem, nodeTitle: string) => {
      sound.playUpgrade();
      setState((prev) => {
        const gearOutcome = processIncomingGear(prev, [item]);
        return {
          ...prev,
          starShards: prev.starShards + gearOutcome.shardGain,
          materials: {
            ...prev.materials,
            ore: prev.materials.ore + gearOutcome.oreGain,
            refinedOre: prev.materials.refinedOre + gearOutcome.refinedOreGain,
          },
          inventory: gearOutcome.inventory,
          codexGear: Array.from(new Set([...(prev.codexGear ?? []), ...gearOutcome.codexTokens])),
        };
      });
      showToast(
        `High-Risk Spoils (${nodeTitle}): [${RARITY_CONFIG[item.rarity].label}] ${item.name}${
          item.gearLevel ? ` · Lv.${item.gearLevel}` : ''
        }`
      );
    },
    [showToast]
  );

  const handleHighRiskDungeonSetShards = useCallback(
    (grant: SetShardGrant, nodeTitle: string) => {
      sound.playCoin();
      setState((prev) => ({
        ...prev,
        gearSetShards: {
          ...(prev.gearSetShards ?? {}),
          [grant.setId]: (prev.gearSetShards?.[grant.setId] ?? 0) + grant.amount,
        },
      }));
      showToast(
        `High-Risk Spoils (${nodeTitle}): +${grant.amount} ${getGearSetDisplayName(grant.setId)} Shards`
      );
    },
    [showToast]
  );

  const handleCollectDungeonRewards = useCallback(
    (payload: DungeonCollectPayload) => {
      const { dungeonId, difficulty, rewards, defeatedEnemyNames } = payload;
      const newGear: GearItem[] = [
        ...(rewards.primaryGear ? [rewards.primaryGear] : []),
        ...(rewards.bonusGear ? [rewards.bonusGear] : []),
      ];
      const shardGrants = mergeSetShardGrants(rewards.setShardGrants ?? []);
      const isFrost = dungeonId === 'frostcrown';

      setState((prev) => {
        const gearOutcome = processIncomingGear(prev, newGear);
        const updated = applyExpAndRewards(
          prev,
          rewards.gold,
          rewards.exp,
          rewards.shards + gearOutcome.shardGain
        );
        const nextGearSetShards = { ...(prev.gearSetShards ?? {}) };
        for (const g of shardGrants) {
          nextGearSetShards[g.setId] = (nextGearSetShards[g.setId] ?? 0) + g.amount;
        }
        const enemyTokens = defeatedEnemyNames.flatMap((n) => resolveEnemyCodexIds(n));
        const enemyRawNames = defeatedEnemyNames
          .map((n) => n.trim().toLowerCase())
          .filter(Boolean);

        const libNodeId = isFrost ? 'frostcrown_spire' : dungeonId;
        const nextLiberated = Array.from(new Set([...prev.liberatedNodes, libNodeId]));
        const nextContracts = isFrost
          ? Array.from(new Set([...prev.completedContracts, 'contract_frostcrown']))
          : dungeonId === 'sun_pyramid'
          ? Array.from(new Set([...prev.completedContracts, 'contract_terra_pyramid']))
          : prev.completedContracts;

        const prevClears = new Set<DungeonDifficulty>(prev.dungeonClears?.[dungeonId] ?? []);
        prevClears.add('normal');
        if (difficulty === 'hard' || difficulty === 'insane') prevClears.add('hard');
        if (difficulty === 'insane') prevClears.add('insane');

        const nextBuff = prev.activeCauldronBuff
          ? prev.activeCauldronBuff.battlesRemaining > 1
            ? {
                ...prev.activeCauldronBuff,
                battlesRemaining: prev.activeCauldronBuff.battlesRemaining - 1,
              }
            : null
          : null;

        const refundReserve = normalizeTroops(prev.armyReserve);
        if (prev.siegeBuff) {
          for (const uid of TROOP_UNIT_IDS) {
            refundReserve[uid] += prev.siegeBuff.units[uid] ?? 0;
          }
        }

        return {
          ...updated,
          ...addDailyProgress(prev, { cathedral_floors: 2 }),
          activeCauldronBuff: nextBuff,
          siegeBuff: null,
          armyReserve: refundReserve,
          prayerSeals: updated.prayerSeals + rewards.seals,
          skillEssence: updated.skillEssence + rewards.essence,
          materials: {
            ...updated.materials,
            ore: updated.materials.ore + rewards.ore + gearOutcome.oreGain,
            refinedOre:
              updated.materials.refinedOre + rewards.refinedOre + gearOutcome.refinedOreGain,
            astralOre: (updated.materials.astralOre ?? 0) + rewards.astralOre,
            stone: (updated.materials.stone ?? 0) + rewards.stone,
            spiritDew: (updated.materials.spiritDew ?? 0) + (rewards.spiritDew ?? 0),
            soulFruit: (updated.materials.soulFruit ?? 0) + (rewards.soulFruit ?? 0),
            iceDew: (updated.materials.iceDew ?? 0) + (rewards.iceDew ?? 0),
          },
          inventory: gearOutcome.inventory,
          gearSetShards: nextGearSetShards,
          liberatedNodes: nextLiberated,
          completedContracts: nextContracts,
          dungeonClears: {
            ...(prev.dungeonClears ?? {}),
            [dungeonId]: Array.from(prevClears),
          },
          codexGear: Array.from(new Set([...(prev.codexGear ?? []), ...gearOutcome.codexTokens])),
          codexEnemies: Array.from(new Set([...(prev.codexEnemies ?? []), ...enemyTokens])),
          codexEnemyNames: Array.from(
            new Set([...(prev.codexEnemyNames ?? []), ...enemyRawNames])
          ),
          frostspireNormalCleared: isFrost
            ? Boolean(
                prev.frostspireNormalCleared || difficulty === 'normal' || difficulty === 'hard'
              )
            : prev.frostspireNormalCleared,
          frostspireHardCleared: isFrost
            ? Boolean(prev.frostspireHardCleared || difficulty === 'hard')
            : prev.frostspireHardCleared,
          frostspireCrests: isFrost
            ? (prev.frostspireCrests ?? 0) + rewards.crests
            : prev.frostspireCrests ?? 0,
          lockTokens: (prev.lockTokens ?? 0) + (rewards.lockstones ?? 0),
          classBadges: {
            ...updated.classBadges,
            [updated.heroClass]: (updated.classBadges[updated.heroClass] ?? 0) + 2,
          },
          statsTracker: {
            ...updated.statsTracker,
            bosses: updated.statsTracker.bosses + 1,
          },
        };
      });

      const gearSummary = newGear
        .map(
          (g) =>
            `[${RARITY_CONFIG[g.rarity].label}] ${g.name}${g.gearLevel ? ` Lv.${g.gearLevel}` : ''}`
        )
        .join(' + ');
      const shardSummary = shardGrants
        .map((g) => `+${g.amount} ${getGearSetDisplayName(g.setId)} Shards`)
        .join(' + ');
      const rewardSummary = [gearSummary, shardSummary].filter(Boolean).join(' · ');
      const lockNote = rewards.lockstones > 0 ? ` · +${rewards.lockstones} Lockstone` : '';
      showToast(
        isFrost
          ? `Rank ${rewards.breakdown.rank} Collected! +${rewards.crests} Crest${rewardSummary ? ` · ${rewardSummary}` : ''}`
          : `Rank ${rewards.breakdown.rank} Cleared! ${rewardSummary}${lockNote}`
      );
    },
    [applyExpAndRewards, showToast]
  );

  const handleNavigateToEnemySource = useCallback(
    (route: CodexEnemyRoute) => {
      sound.playClick();
      setMapExpanded(false);
      setActiveDungeonRun(null);
      setTrialStage(null);

      switch (route.kind) {
        case 'story': {
          const target = STAGES.find((s) => s.id === route.stageId);
          setState((p) => ({
            ...p,
            currentContinentId: 'water',
            currentStage: target?.id ?? p.currentStage,
          }));
          setActiveTab('portal');
          return;
        }
        case 'world_node': {
          setState((p) => ({ ...p, currentContinentId: route.continentId }));
          setFocusedWorldTownId(
            route.nodeId === 'water' || route.nodeId === 'earth' ? null : route.nodeId
          );
          setActiveTab('map');
          return;
        }
        case 'cathedral': {
          setState((p) => ({ ...p, currentContinentId: 'water' }));
          setTrialsSection('directory');
          setActiveTab('arena');
          setCathedralModalOpen(true);
          return;
        }
        case 'mines': {
          setState((p) => ({ ...p, currentContinentId: 'earth' }));
          setTrialsSection('directory');
          setActiveTab('arena');
          setMinesModalOpen(true);
          return;
        }
        case 'frostcrown': {
          setTrialsSection('gear');
          setActiveTab('arena');
          return;
        }
        case 'material': {
          setTrialsMaterialTab(route.tab);
          setTrialsSection('materials');
          setActiveTab('arena');
          return;
        }
        case 'mercenary': {
          setActiveTab('mercenaries');
          return;
        }
        case 'order': {
          setActiveTab('order');
          return;
        }
        case 'town_raid': {
          setState((p) => ({ ...p, currentContinentId: 'water' }));
          setFocusedWorldTownId(null);
          setActiveTab('map');
          return;
        }
        case 'realm_boss': {
          setState((p) => ({ ...p, currentContinentId: 'water' }));
          setFocusedWorldTownId(route.targetId);
          setActiveTab('map');
          return;
        }
        case 'future_unimplemented': {
          showToast(route.lockReason);
          return;
        }
      }
    },
    [showToast]
  );

  const handleTrainTroops = (unitId: TroopUnitId, count: number) => {
    const qty = Math.max(1, Math.floor(count));
    const cost = getTrainBatchCost(unitId, qty);
    if (state.gold < cost.gold) {
      showToast(`Need ${cost.gold}G`);
      return;
    }
    if ((state.materials.wood ?? 0) < cost.wood) {
      showToast(`Need ${cost.wood} Wood`);
      return;
    }
    if ((state.materials.stone ?? 0) < cost.stone) {
      showToast(`Need ${cost.stone} Stone`);
      return;
    }
    sound.playUpgrade();
    const now = Date.now();
    setState((prev) => {
      const queue = prev.trainingQueue ?? [];
      const queueTail = queue.reduce((mx, b) => Math.max(mx, b.completesAt), now);
      const batch: TrainingBatch = {
        id: `${now}_${Math.random().toString(36).slice(2, 6)}`,
        unitId,
        count: qty,
        startedAt: queueTail,
        completesAt: queueTail + cost.durationMs,
      };
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        materials: {
          ...prev.materials,
          wood: Math.max(0, (prev.materials.wood ?? 0) - cost.wood),
          stone: Math.max(0, (prev.materials.stone ?? 0) - cost.stone),
        },
        trainingQueue: [...queue, batch],
      };
    });
    showToast(`Training ${qty}× T1 ${TROOP_UNITS[unitId].name}`);
  };

  const handleQuickTrainTroops = (unitId: TroopUnitId, count: number) => {
    const qty = Math.max(1, Math.floor(count));
    const cost = getTrainBatchCost(unitId, qty);
    if (state.gold < cost.gold) {
      showToast(`Need ${cost.gold}G`);
      return;
    }
    if ((state.materials.wood ?? 0) < cost.wood) {
      showToast(`Need ${cost.wood} Wood`);
      return;
    }
    if ((state.materials.stone ?? 0) < cost.stone) {
      showToast(`Need ${cost.stone} Stone`);
      return;
    }
    sound.playUpgrade();
    setState((prev) => {
      const reserve = normalizeTroops(prev.armyReserve);
      reserve[unitId] += qty;
      const topped = prev.autoGarrisonTopUp
        ? applyAutoGarrisonTopUp({ ...prev, armyReserve: reserve })
        : { armyReserve: reserve, townGarrisons: prev.townGarrisons };
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        materials: {
          ...prev.materials,
          wood: Math.max(0, (prev.materials.wood ?? 0) - cost.wood),
          stone: Math.max(0, (prev.materials.stone ?? 0) - cost.stone),
        },
        armyReserve: topped.armyReserve,
        townGarrisons: topped.townGarrisons,
      };
    });
    showToast(`Quick Trained +${qty}× T1 ${TROOP_UNITS[unitId].name}!`);
  };

  const handleQuickFinishTraining = () => {
    const queue = state.trainingQueue ?? [];
    if (queue.length === 0) return;
    const totalDone = queue.reduce((sum, b) => sum + b.count, 0);
    sound.playUpgrade();
    setState((prev) => {
      const reserve = normalizeTroops(prev.armyReserve);
      for (const batch of prev.trainingQueue ?? []) {
        reserve[batch.unitId] += batch.count;
      }
      const topped = prev.autoGarrisonTopUp
        ? applyAutoGarrisonTopUp({ ...prev, armyReserve: reserve })
        : { armyReserve: reserve, townGarrisons: prev.townGarrisons };
      return {
        ...prev,
        armyReserve: topped.armyReserve,
        townGarrisons: topped.townGarrisons,
        trainingQueue: [],
      };
    });
    showToast(`Quick Finished +${totalDone} T1 Troops into Reserve!`);
  };

  const handleQuickTrainSquad = (perUnitCount: number) => {
    const qty = Math.max(1, Math.floor(perUnitCount));
    const totalCost = TROOP_UNIT_IDS.reduce(
      (acc, uid) => {
        const c = getTrainBatchCost(uid, qty);
        return {
          gold: acc.gold + c.gold,
          wood: acc.wood + c.wood,
          stone: acc.stone + c.stone,
        };
      },
      { gold: 0, wood: 0, stone: 0 }
    );
    if (state.gold < totalCost.gold) {
      showToast(`Need ${totalCost.gold}G`);
      return;
    }
    if ((state.materials.wood ?? 0) < totalCost.wood) {
      showToast(`Need ${totalCost.wood} Wood`);
      return;
    }
    if ((state.materials.stone ?? 0) < totalCost.stone) {
      showToast(`Need ${totalCost.stone} Stone`);
      return;
    }
    sound.playUpgrade();
    setState((prev) => {
      const reserve = normalizeTroops(prev.armyReserve);
      for (const uid of TROOP_UNIT_IDS) {
        reserve[uid] += qty;
      }
      const topped = prev.autoGarrisonTopUp
        ? applyAutoGarrisonTopUp({ ...prev, armyReserve: reserve })
        : { armyReserve: reserve, townGarrisons: prev.townGarrisons };
      return {
        ...prev,
        gold: prev.gold - totalCost.gold,
        materials: {
          ...prev.materials,
          wood: Math.max(0, (prev.materials.wood ?? 0) - totalCost.wood),
          stone: Math.max(0, (prev.materials.stone ?? 0) - totalCost.stone),
        },
        armyReserve: topped.armyReserve,
        townGarrisons: topped.townGarrisons,
      };
    });
    showToast(`Quick Trained +${qty * TROOP_UNIT_IDS.length} Balanced T1 Squad!`);
  };

  const handleToggleAutoGarrison = () => {
    const nextVal = !(state.autoGarrisonTopUp ?? false);
    sound.playClick();
    setState((prev) => {
      const next = !(prev.autoGarrisonTopUp ?? false);
      const updated = { ...prev, autoGarrisonTopUp: next };
      if (!next) return updated;
      const topped = applyAutoGarrisonTopUp(updated);
      return {
        ...updated,
        armyReserve: topped.armyReserve,
        townGarrisons: topped.townGarrisons,
      };
    });
    showToast(nextVal ? 'Smart Auto-Top-Up: ON' : 'Smart Auto-Top-Up: OFF');
  };

  const handleDistributeTroop = (townId: string, unitId: TroopUnitId, delta: number) => {
    if (delta === 0) return;
    if (state.townThreats?.[townId]?.status === 'captured') {
      showToast('Recapture this town before garrisoning');
      return;
    }
    const hub = CONTINENTS.flatMap((c) => c.settlements ?? []).find((s) => s.id === townId);
    if (!hub || !isHubConquered(hub.id, hub.tier, state)) return;
    const lv = state.settlementLevels?.[townId] ?? 1;
    const cap = getTownGarrisonCap(hub.tier, lv);

    sound.playClick();
    setState((prev) => {
      const reserve = normalizeTroops(prev.armyReserve);
      const garrisons = { ...(prev.townGarrisons ?? {}) };
      const townTroops = normalizeTroops(garrisons[townId]);
      const currentTotal = TROOP_UNIT_IDS.reduce((s, id) => s + townTroops[id], 0);

      if (delta > 0) {
        const room = Math.max(0, cap - currentTotal);
        const move = Math.min(delta, reserve[unitId], room);
        if (move <= 0) return prev;
        reserve[unitId] -= move;
        townTroops[unitId] += move;
      } else {
        const move = Math.min(Math.abs(delta), townTroops[unitId]);
        if (move <= 0) return prev;
        townTroops[unitId] -= move;
        reserve[unitId] += move;
      }

      garrisons[townId] = townTroops;
      return {
        ...prev,
        armyReserve: reserve,
        townGarrisons: garrisons,
      };
    });
  };

  const handleBulkDistribute = (mode: 'auto_fill' | 'split' | 'recall_all') => {
    const hubs = getAllConqueredHubs(state).filter(
      (h) => state.townThreats?.[h.id]?.status !== 'captured'
    );
    if (hubs.length === 0) return;
    sound.playUpgrade();

    setState((prev) => {
      const nextReserve = normalizeTroops(prev.armyReserve);
      const nextGarrisons: Record<string, ReturnType<typeof createEmptyTroops>> = {};
      Object.entries(prev.townGarrisons ?? {}).forEach(([id, counts]) => {
        nextGarrisons[id] = normalizeTroops(counts);
      });

      if (mode === 'recall_all' || mode === 'split') {
        for (const [id, counts] of Object.entries(nextGarrisons)) {
          for (const uid of TROOP_UNIT_IDS) {
            nextReserve[uid] += counts[uid];
          }
          nextGarrisons[id] = createEmptyTroops();
        }
        if (mode === 'recall_all') {
          return { ...prev, armyReserve: nextReserve, townGarrisons: nextGarrisons };
        }
      }

      if (mode === 'split') {
        const caps: Record<string, number> = {};
        for (const h of hubs) {
          caps[h.id] = getTownGarrisonCap(h.tier, prev.settlementLevels?.[h.id] ?? 1);
          nextGarrisons[h.id] = createEmptyTroops();
        }
        let cursor = 0;
        for (const uid of TROOP_UNIT_IDS) {
          while (nextReserve[uid] > 0) {
            let placed = false;
            for (let step = 0; step < hubs.length; step++) {
              const target = hubs[(cursor + step) % hubs.length];
              const curSum = TROOP_UNIT_IDS.reduce((s, u) => s + nextGarrisons[target.id][u], 0);
              if (curSum < caps[target.id]) {
                nextGarrisons[target.id][uid] += 1;
                nextReserve[uid] -= 1;
                cursor = (cursor + step + 1) % hubs.length;
                placed = true;
                break;
              }
            }
            if (!placed) break;
          }
        }
        return { ...prev, armyReserve: nextReserve, townGarrisons: nextGarrisons };
      }

      // auto_fill ("Reinforce All"): prioritize towns under raid first, then largest garrison deficit on frontier
      const sortedHubs = [...hubs].sort((a, b) => {
        const aThreat = prev.townThreats?.[a.id]?.status === 'raid' ? 0 : 1;
        const bThreat = prev.townThreats?.[b.id]?.status === 'raid' ? 0 : 1;
        if (aThreat !== bThreat) return aThreat - bThreat;
        const aCap = getTownGarrisonCap(a.tier, prev.settlementLevels?.[a.id] ?? 1);
        const bCap = getTownGarrisonCap(b.tier, prev.settlementLevels?.[b.id] ?? 1);
        const aCur = getTotalTroopCount(normalizeTroops(nextGarrisons[a.id]));
        const bCur = getTotalTroopCount(normalizeTroops(nextGarrisons[b.id]));
        return (bCap - bCur) - (aCap - aCur);
      });
      const priorityUnits: TroopUnitId[] = ['cavalry', 'assassin', 'mage', 'ranger', 'swordsman'];
      for (const h of sortedHubs) {
        const cap = getTownGarrisonCap(h.tier, prev.settlementLevels?.[h.id] ?? 1);
        const cur = nextGarrisons[h.id] ?? createEmptyTroops();
        let total = TROOP_UNIT_IDS.reduce((s, u) => s + cur[u], 0);
        for (const uid of priorityUnits) {
          if (total >= cap) break;
          const move = Math.min(nextReserve[uid], cap - total);
          if (move > 0) {
            cur[uid] += move;
            nextReserve[uid] -= move;
            total += move;
          }
        }
        nextGarrisons[h.id] = cur;
      }

      return { ...prev, armyReserve: nextReserve, townGarrisons: nextGarrisons };
    });

    showToast(
      mode === 'recall_all'
        ? 'Recalled all garrisons to Reserve'
        : mode === 'split'
        ? 'Distributed troops evenly across towns'
        : 'Reinforced priority town garrisons'
    );
  };

  const handlePromoteTroop = (unitId: TroopUnitId, fromTier: 1 | 2, count: number) => {
    const nextTier = (fromTier + 1) as TroopTier;
    if (!isTroopTierUnlocked(nextTier, state)) {
      showToast('Tier 2 Promotions unlock after shattering the Eastern Storm-Wall!');
      return;
    }
    const qty = Math.max(1, Math.floor(count));
    const cost = getPromoteTroopCost(fromTier, qty);
    const sourceBucket =
      fromTier === 1 ? normalizeTroops(state.armyReserve) : normalizeTroops(state.armyTier2);
    if (sourceBucket[unitId] < qty) {
      showToast(`Need ${qty}× T${fromTier} ${TROOP_UNITS[unitId].name}`);
      return;
    }
    const crests = normalizeTroops(state.classCrests);
    if (crests[unitId] < cost.crests) {
      showToast(`Need ${cost.crests} ${TROOP_UNITS[unitId].name} Crests (Mercenaries & Dispatches)`);
      return;
    }
    if (state.gold < cost.gold) {
      showToast(`Need ${cost.gold}G`);
      return;
    }
    if ((state.materials.refinedOre ?? 0) < cost.refinedOre) {
      showToast(`Need ${cost.refinedOre} Refined Ore`);
      return;
    }
    if ((state.materials.astralOre ?? 0) < cost.astralOre) {
      showToast(`Need ${cost.astralOre} Astral Ore`);
      return;
    }
    sound.playUpgrade();
    setState((prev) => {
      const nextT1 = normalizeTroops(prev.armyReserve);
      const nextT2 = normalizeTroops(prev.armyTier2);
      const nextT3 = normalizeTroops(prev.armyTier3);
      const nextCrests = normalizeTroops(prev.classCrests);
      if (fromTier === 1) {
        nextT1[unitId] -= qty;
        nextT2[unitId] += qty;
      } else {
        nextT2[unitId] -= qty;
        nextT3[unitId] += qty;
      }
      nextCrests[unitId] -= cost.crests;
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        materials: {
          ...prev.materials,
          refinedOre: Math.max(0, (prev.materials.refinedOre ?? 0) - cost.refinedOre),
          astralOre: Math.max(0, (prev.materials.astralOre ?? 0) - cost.astralOre),
        },
        armyReserve: nextT1,
        armyTier2: nextT2,
        armyTier3: nextT3,
        classCrests: nextCrests,
      };
    });
    const nextTitle = TROOP_TIER_META[unitId][(fromTier + 1) as TroopTier].title;
    showToast(`Promoted ${qty}× ${nextTitle} (T${fromTier + 1})!`);
  };

  const handleStartDispatch = (
    defId: string,
    unitId: TroopUnitId,
    tier: TroopTier,
    count: number
  ) => {
    const def = DISPATCH_MISSIONS.find((m) => m.id === defId);
    if (!def) return;
    if (def.requiredAct === 2 && !hasTerravoraUnlocked(state)) {
      showToast('Eastern Caravan Dispatches unlock after shattering the Storm-Wall!');
      return;
    }
    if (!isTroopTierUnlocked(tier, state)) {
      showToast('Tier 2 Troops unlock after shattering the Eastern Storm-Wall!');
      return;
    }
    if ((state.troopDispatches ?? []).length >= 3) {
      showToast('Max 3 concurrent Dispatches active');
      return;
    }
    const qty = Math.max(def.minSoldiers, Math.floor(count));
    const bucket =
      tier === 3
        ? normalizeTroops(state.armyTier3)
        : tier === 2
        ? normalizeTroops(state.armyTier2)
        : normalizeTroops(state.armyReserve);
    if (bucket[unitId] < qty) {
      showToast(`Need ${qty}× T${tier} ${TROOP_UNITS[unitId].name} in Reserve`);
      return;
    }
    sound.playClick();
    const now = Date.now();
    const mission: TroopDispatchMission = {
      id: `disp_${now}_${Math.random().toString(36).slice(2, 6)}`,
      defId: def.id,
      title: def.title,
      unitId,
      tier,
      count: qty,
      startedAt: now,
      completesAt: now + def.durationSec * 1000,
    };
    setState((prev) => {
      const nextT1 = normalizeTroops(prev.armyReserve);
      const nextT2 = normalizeTroops(prev.armyTier2);
      const nextT3 = normalizeTroops(prev.armyTier3);
      if (tier === 3) nextT3[unitId] -= qty;
      else if (tier === 2) nextT2[unitId] -= qty;
      else nextT1[unitId] -= qty;
      return {
        ...prev,
        armyReserve: nextT1,
        armyTier2: nextT2,
        armyTier3: nextT3,
        troopDispatches: [...(prev.troopDispatches ?? []), mission],
      };
    });
    showToast(`Dispatched ${qty}× T${tier} ${TROOP_UNITS[unitId].name} on ${def.title}`);
  };

  const handleClaimDispatch = (dispatchId: string) => {
    const dispatches = state.troopDispatches ?? [];
    const mission = dispatches.find((d) => d.id === dispatchId);
    if (!mission) return;
    const now = Date.now();
    if (now < mission.completesAt) {
      showToast('Expedition is still en route!');
      return;
    }
    const readyMissions = dispatches.filter((d) => now >= d.completesAt);
    if (readyMissions.length === 0) return;

    const rolled = readyMissions.map((m) => {
      const def = DISPATCH_MISSIONS.find((dm) => dm.id === m.defId) ?? DISPATCH_MISSIONS[0];
      return {
        mission: m,
        loot: rollDispatchRewards(def, m.unitId, m.tier, m.count),
      };
    });
    const readyIds = new Set(readyMissions.map((m) => m.id));
    sound.playUpgrade();

    setState((prev) => {
      const nextT1 = normalizeTroops(prev.armyReserve);
      const nextT2 = normalizeTroops(prev.armyTier2);
      const nextT3 = normalizeTroops(prev.armyTier3);
      const nextCrests = normalizeTroops(prev.classCrests);
      let addGold = 0;
      let addShards = 0;
      let addReroll = 0;
      let addLock = 0;
      let addWood = 0;
      let addStone = 0;
      let addOre = 0;
      let addRefined = 0;
      let addAstral = 0;
      let addDew = 0;
      let addFruit = 0;

      for (const { mission: m, loot } of rolled) {
        if (!(prev.troopDispatches ?? []).some((d) => d.id === m.id)) continue;
        if (m.tier === 3) nextT3[m.unitId] += m.count;
        else if (m.tier === 2) nextT2[m.unitId] += m.count;
        else nextT1[m.unitId] += m.count;
        if (loot.crests > 0) {
          nextCrests[loot.crestUnitId] += loot.crests;
        }
        addGold += loot.gold;
        addShards += loot.shards;
        addReroll += loot.rerollTokens;
        addLock += loot.lockTokens;
        addWood += loot.wood;
        addStone += loot.stone;
        addOre += loot.ore;
        addRefined += loot.refinedOre;
        addAstral += loot.astralOre;
        addDew += loot.spiritDew;
        addFruit += loot.soulFruit;
      }

      return {
        ...prev,
        gold: prev.gold + addGold,
        starShards: prev.starShards + addShards,
        rerollTokens: (prev.rerollTokens ?? 0) + addReroll,
        lockTokens: (prev.lockTokens ?? 0) + addLock,
        materials: {
          ...prev.materials,
          wood: (prev.materials.wood ?? 0) + addWood,
          stone: (prev.materials.stone ?? 0) + addStone,
          ore: (prev.materials.ore ?? 0) + addOre,
          refinedOre: (prev.materials.refinedOre ?? 0) + addRefined,
          astralOre: (prev.materials.astralOre ?? 0) + addAstral,
          spiritDew: (prev.materials.spiritDew ?? 0) + addDew,
          soulFruit: (prev.materials.soulFruit ?? 0) + addFruit,
        },
        armyReserve: nextT1,
        armyTier2: nextT2,
        armyTier3: nextT3,
        classCrests: nextCrests,
        troopDispatches: (prev.troopDispatches ?? []).filter((d) => !readyIds.has(d.id)),
      };
    });

    const sumGold = rolled.reduce((s, r) => s + r.loot.gold, 0);
    const sumOre = rolled.reduce((s, r) => s + r.loot.ore, 0);
    const sumShards = rolled.reduce((s, r) => s + r.loot.shards, 0);
    const sumRefined = rolled.reduce((s, r) => s + r.loot.refinedOre, 0);
    const sumAstral = rolled.reduce((s, r) => s + r.loot.astralOre, 0);
    const sumDew = rolled.reduce((s, r) => s + r.loot.spiritDew, 0);
    const sumFruit = rolled.reduce((s, r) => s + r.loot.soulFruit, 0);
    const sumReroll = rolled.reduce((s, r) => s + r.loot.rerollTokens, 0);
    const sumLock = rolled.reduce((s, r) => s + r.loot.lockTokens, 0);
    const sumCrests = rolled.reduce((s, r) => s + r.loot.crests, 0);
    const totalSoldiers = rolled.reduce((s, r) => s + r.mission.count, 0);

    const items: Array<{ kind: ResourceKind; label: string }> = [
      { kind: 'gold', label: `+${formatCompact(sumGold)}` },
      { kind: 'ore', label: `+${sumOre}` },
      { kind: 'starShards', label: `+${sumShards}` },
    ];
    if (sumRefined > 0) items.push({ kind: 'refinedOre', label: `+${sumRefined}` });
    if (sumAstral > 0) items.push({ kind: 'astralOre', label: `+${sumAstral}` });
    if (sumDew > 0) items.push({ kind: 'spiritDew', label: `+${sumDew}` });
    if (sumFruit > 0) items.push({ kind: 'soulFruit', label: `+${sumFruit}` });
    if (sumReroll > 0) items.push({ kind: 'rerollCrystal', label: `+${sumReroll}` });
    if (sumLock > 0) items.push({ kind: 'lockstone', label: `+${sumLock}` });

    const singleLoot = rolled[0].loot;
    const footerNote =
      rolled.length === 1
        ? singleLoot.crests > 0
          ? `+${singleLoot.crests} ${TROOP_UNITS[singleLoot.crestUnitId].name} Crest · ${mission.count} Soldiers Returned`
          : `${mission.count} Soldiers Returned`
        : sumCrests > 0
        ? `+${sumCrests} Class Crests · ${totalSoldiers} Soldiers Returned`
        : `${totalSoldiers} Soldiers Returned`;

    showLootBanner(
      rolled.length === 1
        ? `${mission.title} Returned!`
        : `Claimed ${rolled.length} Expeditions!`,
      items,
      footerNote
    );
  };

  const handleAssignPatrol = (regionId: string, unitId: TroopUnitId, delta: number) => {
    if (delta === 0) return;
    const region = PATROL_REGIONS.find((r) => r.id === regionId);
    if (!region || !isPatrolRegionUnlocked(regionId, state)) {
      showToast('Patrol region locked');
      return;
    }
    sound.playClick();
    setState((prev) => {
      const reserve = normalizeTroops(prev.armyReserve);
      const patrols = { ...(prev.mapPatrols ?? {}) };
      const existing: TroopPatrolAssignment = patrols[regionId] ?? {
        regionId,
        units: createEmptyTroops(),
        pendingGold: 0,
        pendingOre: 0,
        pendingShards: 0,
        pendingCrests: 0,
        startedAt: Date.now(),
      };
      const units = normalizeTroops(existing.units);
      const curTotal = getTotalTroopCount(units);

      if (delta > 0) {
        const room = Math.max(0, region.maxSoldiers - curTotal);
        const move = Math.min(delta, reserve[unitId], room);
        if (move <= 0) return prev;
        reserve[unitId] -= move;
        units[unitId] += move;
      } else {
        const move = Math.min(Math.abs(delta), units[unitId]);
        if (move <= 0) return prev;
        units[unitId] -= move;
        reserve[unitId] += move;
      }

      patrols[regionId] = { ...existing, units };
      return { ...prev, armyReserve: reserve, mapPatrols: patrols };
    });
  };

  const handleClaimPatrol = (regionId: string) => {
    const clickedEntry = state.mapPatrols?.[regionId];
    if (
      !clickedEntry ||
      (clickedEntry.pendingGold <= 0 &&
        clickedEntry.pendingOre <= 0 &&
        clickedEntry.pendingShards <= 0 &&
        clickedEntry.pendingCrests <= 0)
    ) {
      return;
    }

    const patrolsEntries = Object.entries(state.mapPatrols ?? {}).filter(
      ([, entry]) =>
        entry &&
        (entry.pendingGold > 0 ||
          entry.pendingOre > 0 ||
          entry.pendingShards > 0 ||
          entry.pendingCrests > 0)
    );
    if (patrolsEntries.length === 0) return;

    const totalGold = patrolsEntries.reduce((s, [, e]) => s + e.pendingGold, 0);
    const totalOre = patrolsEntries.reduce((s, [, e]) => s + e.pendingOre, 0);

    sound.playUpgrade();
    setState((prev) => {
      const nextPatrols = { ...(prev.mapPatrols ?? {}) };
      const crests = normalizeTroops(prev.classCrests);
      let addGold = 0;
      let addOre = 0;
      let addShards = 0;

      for (const [id, cur] of Object.entries(nextPatrols)) {
        if (
          !cur ||
          (cur.pendingGold <= 0 &&
            cur.pendingOre <= 0 &&
            cur.pendingShards <= 0 &&
            cur.pendingCrests <= 0)
        ) {
          continue;
        }
        addGold += cur.pendingGold;
        addOre += cur.pendingOre;
        addShards += cur.pendingShards;
        const reg = PATROL_REGIONS.find((r) => r.id === id);
        if (cur.pendingCrests > 0 && reg) {
          crests[reg.recommendedUnit] = (crests[reg.recommendedUnit] ?? 0) + cur.pendingCrests;
        }
        nextPatrols[id] = {
          ...cur,
          pendingGold: 0,
          pendingOre: 0,
          pendingShards: 0,
          pendingCrests: 0,
        };
      }

      return {
        ...prev,
        gold: prev.gold + addGold,
        starShards: prev.starShards + addShards,
        materials: {
          ...prev.materials,
          ore: (prev.materials.ore ?? 0) + addOre,
        },
        classCrests: crests,
        mapPatrols: nextPatrols,
      };
    });
    showToast(
      patrolsEntries.length === 1
        ? `Collected ${totalGold}G · ${totalOre} Ore from Patrol!`
        : `Collected ${totalGold}G · ${totalOre} Ore from ${patrolsEntries.length} Patrols!`
    );
  };

  const handleRecallPatrol = (regionId: string) => {
    const entry = state.mapPatrols?.[regionId];
    if (!entry) return;
    sound.playClick();
    const region = PATROL_REGIONS.find((r) => r.id === regionId);
    setState((prev) => {
      const cur = prev.mapPatrols?.[regionId];
      if (!cur) return prev;
      const reserve = normalizeTroops(prev.armyReserve);
      for (const uid of TROOP_UNIT_IDS) {
        reserve[uid] += cur.units[uid] ?? 0;
      }
      const crests = normalizeTroops(prev.classCrests);
      if (cur.pendingCrests > 0 && region) {
        crests[region.recommendedUnit] = (crests[region.recommendedUnit] ?? 0) + cur.pendingCrests;
      }
      const nextPatrols = { ...(prev.mapPatrols ?? {}) };
      delete nextPatrols[regionId];
      return {
        ...prev,
        gold: prev.gold + cur.pendingGold,
        starShards: prev.starShards + cur.pendingShards,
        materials: {
          ...prev.materials,
          ore: (prev.materials.ore ?? 0) + cur.pendingOre,
        },
        classCrests: crests,
        armyReserve: reserve,
        mapPatrols: nextPatrols,
      };
    });
    showToast('Patrol recalled and pending spoils collected!');
  };

  // =====================================================================
  // TROOP SYSTEM FIX C: PERMANENT REGIMENT SQUAD HANDLERS
  // =====================================================================

  const handleUpgradeRegiment = (unitId: TroopUnitId, levels: 1 | 5) => {
    const regs = deriveRegimentsFromLegacyState(state);
    const reg = regs[unitId];
    if (reg.level >= MAX_REGIMENT_LEVEL) {
      showToast(`${TROOP_UNITS[unitId].name} Regiment is already MAX Lv.${MAX_REGIMENT_LEVEL}!`);
      return;
    }
    const cost = getRegimentUpgradeCost(reg.level, levels);
    if (cost.levelsGained <= 0) return;
    if (state.gold < cost.gold) {
      showToast(`Need ${cost.gold}G`);
      return;
    }
    if ((state.materials.wood ?? 0) < cost.wood) {
      showToast(`Need ${cost.wood} Wood`);
      return;
    }
    if ((state.materials.stone ?? 0) < cost.stone) {
      showToast(`Need ${cost.stone} Stone`);
      return;
    }
    sound.playUpgrade();
    setState((prev) => {
      const curRegs = deriveRegimentsFromLegacyState(prev);
      const cur = curRegs[unitId];
      const nextLv = Math.min(MAX_REGIMENT_LEVEL, cur.level + cost.levelsGained);
      const nextRegs = {
        ...curRegs,
        [unitId]: { ...cur, level: nextLv },
      };
      const synced = syncLegacyTroopBucketsFromRegiments(nextRegs, prev);
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        materials: {
          ...prev.materials,
          wood: (prev.materials.wood ?? 0) - cost.wood,
          stone: (prev.materials.stone ?? 0) - cost.stone,
        },
        regiments: nextRegs,
        armyReserve: synced.armyReserve,
        armyTier2: synced.armyTier2,
        townGarrisons: synced.townGarrisons,
        mapPatrols:
          Object.keys(synced.mapPatrols).length > 0 ? synced.mapPatrols : prev.mapPatrols,
      };
    });
    showToast(`${TROOP_UNITS[unitId].name} Regiment → Lv.${reg.level + cost.levelsGained}!`);
  };

  const handlePromoteRegiment = (unitId: TroopUnitId) => {
    if (!isTroopTierUnlocked(2, state)) {
      showToast('Tier 2 Promotions unlock in Act II · Terravora!');
      return;
    }
    const regs = deriveRegimentsFromLegacyState(state);
    const reg = regs[unitId];
    if (reg.tier === 2) return;
    const cost = getRegimentPromoteCost(reg);
    if (reg.level < cost.minLevel) {
      showToast(`Raise ${TROOP_UNITS[unitId].name} Regiment to Lv.${cost.minLevel} first`);
      return;
    }
    const crests = normalizeTroops(state.classCrests);
    if (crests[unitId] < cost.crests) {
      showToast(`Need ${cost.crests} ${TROOP_UNITS[unitId].name} Crests`);
      return;
    }
    if (state.gold < cost.gold) {
      showToast(`Need ${cost.gold}G`);
      return;
    }
    if ((state.materials.refinedOre ?? 0) < cost.refinedOre) {
      showToast(`Need ${cost.refinedOre} Refined Ore`);
      return;
    }
    sound.playChestFanfare();
    setState((prev) => {
      const curRegs = deriveRegimentsFromLegacyState(prev);
      const nextRegs = {
        ...curRegs,
        [unitId]: { ...curRegs[unitId], tier: 2 as const },
      };
      const nextCrests = normalizeTroops(prev.classCrests);
      nextCrests[unitId] = Math.max(0, nextCrests[unitId] - cost.crests);
      const synced = syncLegacyTroopBucketsFromRegiments(nextRegs, prev);
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        materials: {
          ...prev.materials,
          refinedOre: Math.max(0, (prev.materials.refinedOre ?? 0) - cost.refinedOre),
        },
        classCrests: nextCrests,
        regiments: nextRegs,
        armyReserve: synced.armyReserve,
        armyTier2: synced.armyTier2,
        townGarrisons: synced.townGarrisons,
        mapPatrols:
          Object.keys(synced.mapPatrols).length > 0 ? synced.mapPatrols : prev.mapPatrols,
      };
    });
    showToast(`${TROOP_TIER_META[unitId][2].title} Regiment promoted to Tier 2!`);
  };

  const handleSetRegimentRole = (unitId: TroopUnitId, role: RegimentRole) => {
    sound.playClick();
    setState((prev) => {
      const curRegs = deriveRegimentsFromLegacyState(prev);
      const cur = curRegs[unitId];
      if (cur.role === role) return prev;
      const nextRegs = {
        ...curRegs,
        [unitId]: {
          ...cur,
          role,
          expeditionDefId: role === 'expedition' ? cur.expeditionDefId : null,
          expeditionStartedAt: role === 'expedition' ? cur.expeditionStartedAt : null,
          expeditionCompletesAt: role === 'expedition' ? cur.expeditionCompletesAt : null,
        },
      };
      const synced = syncLegacyTroopBucketsFromRegiments(nextRegs, prev);
      return {
        ...prev,
        regiments: nextRegs,
        armyReserve: synced.armyReserve,
        armyTier2: synced.armyTier2,
        townGarrisons: synced.townGarrisons,
        mapPatrols: synced.mapPatrols,
      };
    });
    showToast(`${TROOP_UNITS[unitId].name} Regiment assigned to ${REGIMENT_ROLE_META[role].label}`);
  };

  const handleLaunchRegimentExpedition = (unitId: TroopUnitId, missionDefId: string) => {
    const def = DISPATCH_MISSIONS.find((m) => m.id === missionDefId);
    if (!def) return;
    if (def.requiredAct === 2 && !hasTerravoraUnlocked(state)) {
      showToast('Unlock Terravora to launch this Expedition!');
      return;
    }
    const now = Date.now();
    sound.playSkill(state.heroClass);
    setState((prev) => {
      const curRegs = deriveRegimentsFromLegacyState(prev);
      const nextRegs = {
        ...curRegs,
        [unitId]: {
          ...curRegs[unitId],
          role: 'expedition' as const,
          expeditionDefId: def.id,
          expeditionStartedAt: now,
          expeditionCompletesAt: now + def.durationSec * 1000,
        },
      };
      const synced = syncLegacyTroopBucketsFromRegiments(nextRegs, prev);
      return {
        ...prev,
        ...addDailyProgress(prev, { dispatches: 1 }),
        regiments: nextRegs,
        armyReserve: synced.armyReserve,
        armyTier2: synced.armyTier2,
        townGarrisons: synced.townGarrisons,
        mapPatrols: synced.mapPatrols,
      };
    });
    showToast(`${TROOP_UNITS[unitId].name} launched: ${def.title}`);
  };

  const handleClaimRegimentExpedition = (unitId: TroopUnitId) => {
    const regs = deriveRegimentsFromLegacyState(state);
    const reg = regs[unitId];
    if (!reg || !reg.expeditionDefId || !reg.expeditionCompletesAt) return;
    if (Date.now() < reg.expeditionCompletesAt) {
      showToast('Expedition still in progress!');
      return;
    }
    const def = DISPATCH_MISSIONS.find((m) => m.id === reg.expeditionDefId) ?? DISPATCH_MISSIONS[0];
    const loot = getRegimentExpeditionRewards(def, reg);
    sound.playUpgrade();
    setState((prev) => {
      const curRegs = deriveRegimentsFromLegacyState(prev);
      const nextRegs = {
        ...curRegs,
        [unitId]: {
          ...curRegs[unitId],
          expeditionDefId: null,
          expeditionStartedAt: null,
          expeditionCompletesAt: null,
        },
      };
      const nextCrests = normalizeTroops(prev.classCrests);
      if (loot.crests > 0) nextCrests[unitId] += loot.crests;
      return {
        ...prev,
        gold: prev.gold + loot.gold,
        starShards: prev.starShards + loot.shards,
        rerollTokens: (prev.rerollTokens ?? 0) + loot.rerollTokens,
        lockTokens: (prev.lockTokens ?? 0) + loot.lockTokens,
        materials: {
          ...prev.materials,
          wood: (prev.materials.wood ?? 0) + loot.wood,
          stone: (prev.materials.stone ?? 0) + loot.stone,
          ore: (prev.materials.ore ?? 0) + loot.ore,
          refinedOre: (prev.materials.refinedOre ?? 0) + loot.refinedOre,
          astralOre: (prev.materials.astralOre ?? 0) + loot.astralOre,
          spiritDew: (prev.materials.spiritDew ?? 0) + loot.spiritDew,
          soulFruit: (prev.materials.soulFruit ?? 0) + loot.soulFruit,
        },
        classCrests: nextCrests,
        regiments: nextRegs,
      };
    });
    showLootBanner(`${TROOP_UNITS[unitId].name} Returned!`, [
      { kind: 'gold', label: `+${formatCompact(loot.gold)}` },
      { kind: 'ore', label: `+${loot.ore}` },
      { kind: 'starShards', label: `+${loot.shards}` },
    ]);
  };

  const handleAutoAssignRegiments = () => {
    sound.playClick();
    setState((prev) => {
      const curRegs = deriveRegimentsFromLegacyState(prev);
      const optimal: Record<TroopUnitId, RegimentRole> = {
        swordsman: 'garrison',
        ranger: 'patrol',
        mage: 'expedition',
        cavalry: 'garrison',
        assassin: 'patrol',
      };
      const nextRegs = { ...curRegs };
      for (const uid of TROOP_UNIT_IDS) {
        const cur = nextRegs[uid];
        if (cur.role === 'expedition' && cur.expeditionCompletesAt) continue;
        nextRegs[uid] = { ...cur, role: optimal[uid] };
      }
      const synced = syncLegacyTroopBucketsFromRegiments(nextRegs, prev);
      return {
        ...prev,
        regiments: nextRegs,
        armyReserve: synced.armyReserve,
        armyTier2: synced.armyTier2,
        townGarrisons: synced.townGarrisons,
        mapPatrols: synced.mapPatrols,
      };
    });
    showToast('Regiments auto-assigned (2 Garrison · 2 Patrol · 1 Expedition)');
  };

  const handleClaimAllRegimentSpoils = () => {
    const now = Date.now();
    const curRegs = deriveRegimentsFromLegacyState(state);
    let addGold = 0;
    let addOre = 0;
    let addRefined = 0;
    let addShards = 0;
    let addWood = 0;
    let addStone = 0;
    let addReroll = 0;
    let addLock = 0;
    let addDew = 0;
    let addFruit = 0;
    let expCount = 0;
    const nextCrests = normalizeTroops(state.classCrests);
    const nextRegs = { ...curRegs };

    for (const uid of TROOP_UNIT_IDS) {
      const r = curRegs[uid];
      const updated = { ...r };
      if ((r.pendingGold ?? 0) > 0 || (r.pendingOre ?? 0) > 0 || (r.pendingShards ?? 0) > 0 || (r.pendingCrests ?? 0) > 0) {
        addGold += r.pendingGold ?? 0;
        addOre += r.pendingOre ?? 0;
        addShards += r.pendingShards ?? 0;
        if ((r.pendingCrests ?? 0) > 0) nextCrests[uid] += r.pendingCrests ?? 0;
        updated.pendingGold = 0;
        updated.pendingOre = 0;
        updated.pendingShards = 0;
        updated.pendingCrests = 0;
      }
      if (r.role === 'expedition' && r.expeditionDefId && r.expeditionCompletesAt && now >= r.expeditionCompletesAt) {
        const def = DISPATCH_MISSIONS.find((m) => m.id === r.expeditionDefId) ?? DISPATCH_MISSIONS[0];
        const loot = getRegimentExpeditionRewards(def, r);
        addGold += loot.gold;
        addOre += loot.ore;
        addRefined += loot.refinedOre;
        addShards += loot.shards;
        addWood += loot.wood;
        addStone += loot.stone;
        addReroll += loot.rerollTokens;
        addLock += loot.lockTokens;
        addDew += loot.spiritDew;
        addFruit += loot.soulFruit;
        if (loot.crests > 0) nextCrests[uid] += loot.crests;
        updated.expeditionDefId = null;
        updated.expeditionStartedAt = null;
        updated.expeditionCompletesAt = null;
        expCount += 1;
      }
      nextRegs[uid] = updated;
    }

    if (addGold === 0 && addOre === 0 && addShards === 0 && expCount === 0) {
      showToast('No regiment spoils ready yet');
      return;
    }
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: prev.gold + addGold,
      starShards: prev.starShards + addShards,
      rerollTokens: (prev.rerollTokens ?? 0) + addReroll,
      lockTokens: (prev.lockTokens ?? 0) + addLock,
      materials: {
        ...prev.materials,
        wood: (prev.materials.wood ?? 0) + addWood,
        stone: (prev.materials.stone ?? 0) + addStone,
        ore: (prev.materials.ore ?? 0) + addOre,
        refinedOre: (prev.materials.refinedOre ?? 0) + addRefined,
        spiritDew: (prev.materials.spiritDew ?? 0) + addDew,
        soulFruit: (prev.materials.soulFruit ?? 0) + addFruit,
      },
      classCrests: nextCrests,
      regiments: nextRegs,
    }));
    showLootBanner(
      expCount > 0 ? `Claimed Spoils (${expCount} Expedition${expCount > 1 ? 's' : ''})` : 'Claimed Patrol Spoils',
      [
        { kind: 'gold', label: `+${formatCompact(addGold)}` },
        ...(addOre > 0 ? [{ kind: 'ore' as ResourceKind, label: `+${addOre}` }] : []),
        ...(addShards > 0 ? [{ kind: 'starShards' as ResourceKind, label: `+${addShards}` }] : []),
      ]
    );
  };

  const handleToggleAutoRecruit = () => {
    sound.playClick();
    setState((prev) => {
      const next = !prev.barracksAutoRecruit;
      return { ...prev, barracksAutoRecruit: next };
    });
    showToast(
      state.barracksAutoRecruit
        ? 'Auto-Patrol Boost disabled'
        : 'Auto-Patrol Boost enabled (+20% patrol spoils)'
    );
  };

  // =====================================================================
  // 5 ARMY CORPS HANDLERS (Strictly max 5 Corps · max 5 Defended Hubs)
  // =====================================================================

  const handleRecruitCorpsTroop = (
    corpsId: ArmyCorpsId,
    unitId: TroopUnitId,
    delta: number
  ) => {
    const corpsList = deriveCorpsFromState(state);
    const target = corpsList.find((c) => c.id === corpsId);
    if (!target || delta === 0) return;

    if (delta < 0) {
      const curCount = target.troops[unitId] ?? 0;
      const cut = Math.min(curCount, Math.abs(delta));
      if (cut <= 0) return;
      sound.playClick();
      setState((prev) => {
        const list = deriveCorpsFromState(prev);
        const nextList = list.map((c) => {
          if (c.id !== corpsId) return c;
          const nextTroops = { ...c.troops, [unitId]: Math.max(0, (c.troops[unitId] ?? 0) - cut) };
          return { ...c, troops: nextTroops };
        });
        const synced = syncLegacyTroopBucketsFromCorps(nextList, prev);
        return {
          ...prev,
          armyCorps: nextList,
          armyReserve: synced.armyReserve,
          armyTier2: synced.armyTier2,
          townGarrisons: synced.townGarrisons,
          mapPatrols: synced.mapPatrols,
        };
      });
      showToast(`Dismissed ${cut} ${TROOP_UNITS[unitId].name} from ${target.name}`);
      return;
    }

    const curTotal = getCorpsTroopCount(target);
    const room = Math.max(0, CORPS_MAX_TROOPS - curTotal);
    const qty = Math.min(room, Math.floor(delta));
    if (qty <= 0) {
      showToast(`${target.name} is full (${CORPS_MAX_TROOPS}/${CORPS_MAX_TROOPS})!`);
      return;
    }
    const cost = getTrainBatchCost(unitId, qty);
    if (state.gold < cost.gold) {
      showToast(`Need ${cost.gold}G`);
      return;
    }
    if ((state.materials.wood ?? 0) < cost.wood) {
      showToast(`Need ${cost.wood} Wood`);
      return;
    }
    if ((state.materials.stone ?? 0) < cost.stone) {
      showToast(`Need ${cost.stone} Stone`);
      return;
    }
    sound.playUpgrade();
    setState((prev) => {
      const list = deriveCorpsFromState(prev);
      const nextList = list.map((c) => {
        if (c.id !== corpsId) return c;
        const nextTroops = { ...c.troops, [unitId]: (c.troops[unitId] ?? 0) + qty };
        return { ...c, troops: nextTroops };
      });
      const synced = syncLegacyTroopBucketsFromCorps(nextList, prev);
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        materials: {
          ...prev.materials,
          wood: Math.max(0, (prev.materials.wood ?? 0) - cost.wood),
          stone: Math.max(0, (prev.materials.stone ?? 0) - cost.stone),
        },
        armyCorps: nextList,
        armyReserve: synced.armyReserve,
        armyTier2: synced.armyTier2,
        townGarrisons: synced.townGarrisons,
        mapPatrols: synced.mapPatrols,
      };
    });
    showToast(`Recruited +${qty} ${TROOP_UNITS[unitId].name} into ${target.name}`);
  };

  const handlePromoteCorps = (corpsId: ArmyCorpsId) => {
    if (!isTroopTierUnlocked(2, state)) {
      showToast('Tier 2 Promotions unlock in Act II · Terravora!');
      return;
    }
    const list = deriveCorpsFromState(state);
    const target = list.find((c) => c.id === corpsId);
    if (!target || target.tier === 2) return;
    const cost = getCorpsPromoteCost(target);
    if (getCorpsTroopCount(target) < cost.minTroops) {
      showToast(`Recruit at least ${cost.minTroops} troops in ${target.name} first`);
      return;
    }
    if (state.gold < cost.gold) {
      showToast(`Need ${cost.gold}G`);
      return;
    }
    if ((state.materials.refinedOre ?? 0) < cost.refinedOre) {
      showToast(`Need ${cost.refinedOre} Refined Ore`);
      return;
    }
    sound.playChestFanfare();
    setState((prev) => {
      const curList = deriveCorpsFromState(prev);
      const nextList = curList.map((c) =>
        c.id === corpsId ? { ...c, tier: 2 as const } : c
      );
      const synced = syncLegacyTroopBucketsFromCorps(nextList, prev);
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        materials: {
          ...prev.materials,
          refinedOre: Math.max(0, (prev.materials.refinedOre ?? 0) - cost.refinedOre),
        },
        armyCorps: nextList,
        armyReserve: synced.armyReserve,
        armyTier2: synced.armyTier2,
        townGarrisons: synced.townGarrisons,
        mapPatrols: synced.mapPatrols,
      };
    });
    showToast(`${target.name} promoted to Tier 2!`);
  };

  const handleDeployCorps = (
    corpsId: ArmyCorpsId,
    role: ArmyCorpsRole,
    continentId: 'water' | 'earth' | 'air',
    targetSettlementId?: string | null,
    placement?: CorpsDeployPlacement
  ) => {
    const resolvedContinent: 'water' | 'earth' | 'air' =
      continentId === 'air' && !hasAetherisUnlocked(state)
        ? hasTerravoraUnlocked(state)
          ? 'earth'
          : 'water'
        : continentId === 'earth' && !hasTerravoraUnlocked(state)
        ? 'water'
        : continentId;
    if (role === 'garrison' && targetSettlementId) {
      const targetDef = CONTINENTS.flatMap((c) => c.settlements ?? []).find(
        (s) => s.id === targetSettlementId
      );
      if (!isDefendableSettlement(targetSettlementId, targetDef?.tier)) {
        showToast('Only Cities and Capitals can be garrisoned!');
        return;
      }
    }
    sound.playClick();
    setState((prev) => {
      const curList = deriveCorpsFromState(prev);
      const nextList = curList.map((c) => {
        if (
          role === 'garrison' &&
          targetSettlementId &&
          c.id !== corpsId &&
          c.role === 'garrison' &&
          c.targetSettlementId === targetSettlementId
        ) {
          return {
            ...c,
            role: 'idle' as const,
            targetSettlementId: null,
            targetMapX: null,
            targetMapZ: null,
            targetLocationLabel: null,
            scavengeZoneId: null,
          };
        }
        if (c.id !== corpsId) return c;
        if (role === 'garrison' && !targetSettlementId) {
          return {
            ...c,
            role: 'idle' as const,
            targetSettlementId: null,
            targetMapX: null,
            targetMapZ: null,
            targetLocationLabel: null,
            scavengeZoneId: null,
          };
        }
        if (role === 'idle') {
          return {
            ...c,
            role: 'idle' as const,
            targetSettlementId: null,
            targetMapX: null,
            targetMapZ: null,
            targetLocationLabel: null,
            scavengeZoneId: null,
          };
        }
        return {
          ...c,
          role,
          continentId: resolvedContinent,
          targetSettlementId: role === 'garrison' ? targetSettlementId ?? null : null,
          targetMapX: placement?.mapX ?? null,
          targetMapZ: placement?.mapZ ?? null,
          targetLocationLabel: placement?.locationLabel ?? null,
          scavengeZoneId: role === 'scavenge' ? placement?.scavengeZoneId ?? null : null,
        };
      });
      const synced = syncLegacyTroopBucketsFromCorps(nextList, prev);
      return {
        ...prev,
        armyCorps: nextList,
        armyReserve: synced.armyReserve,
        armyTier2: synced.armyTier2,
        townGarrisons: synced.townGarrisons,
        mapPatrols: synced.mapPatrols,
      };
    });
    const corpsName = deriveCorpsFromState(state).find((c) => c.id === corpsId)?.name ?? 'Corps';
    if (role === 'garrison' && targetSettlementId) {
      const hub = CONTINENTS.flatMap((c) => c.settlements ?? []).find((s) => s.id === targetSettlementId);
      showToast(`${corpsName} garrisoned at ${hub?.name ?? targetSettlementId}`);
    } else if ((role === 'patrol' || role === 'scavenge') && placement?.locationLabel) {
      showToast(
        `${corpsName} deployed to ${ARMY_CORPS_ROLE_META[role].label} · ${placement.locationLabel}`
      );
    } else {
      showToast(`${corpsName} assigned to ${ARMY_CORPS_ROLE_META[role].label}`);
    }
  };

  const handleCollectCorpsSpoils = (corpsId?: ArmyCorpsId) => {
    const curList = deriveCorpsFromState(state);
    let addGold = 0;
    let addWood = 0;
    let addStone = 0;
    let addOre = 0;
    let addRefined = 0;
    let addShards = 0;
    let addCrests = 0;
    const nextCrests = normalizeTroops(state.classCrests);
    const nextList = curList.map((c) => {
      if (corpsId && c.id !== corpsId) return c;
      const g = c.pendingGold ?? 0;
      const w = c.pendingWood ?? 0;
      const s = c.pendingStone ?? 0;
      const o = c.pendingOre ?? 0;
      const ro = c.pendingRefinedOre ?? 0;
      const sh = c.pendingShards ?? 0;
      const cr = c.pendingCrests ?? 0;
      addGold += g;
      addWood += w;
      addStone += s;
      addOre += o;
      addRefined += ro;
      addShards += sh;
      addCrests += cr;
      if (cr > 0) {
        const randUid = TROOP_UNIT_IDS[Math.floor(Math.random() * TROOP_UNIT_IDS.length)];
        nextCrests[randUid] += cr;
      }
      return {
        ...c,
        pendingGold: 0,
        pendingWood: 0,
        pendingStone: 0,
        pendingOre: 0,
        pendingRefinedOre: 0,
        pendingShards: 0,
        pendingCrests: 0,
      };
    });
    if (addGold + addWood + addStone + addOre + addRefined + addShards + addCrests === 0) {
      showToast('No Corps spoils ready yet');
      return;
    }
    sound.playUpgrade();
    setState((prev) => ({
      ...prev,
      gold: prev.gold + addGold,
      starShards: prev.starShards + addShards,
      materials: {
        ...prev.materials,
        wood: (prev.materials.wood ?? 0) + addWood,
        stone: (prev.materials.stone ?? 0) + addStone,
        ore: (prev.materials.ore ?? 0) + addOre,
        refinedOre: (prev.materials.refinedOre ?? 0) + addRefined,
      },
      classCrests: nextCrests,
      armyCorps: nextList,
    }));
    const items: Array<{ kind: ResourceKind; label: string }> = [];
    if (addGold > 0) items.push({ kind: 'gold', label: `+${formatCompact(addGold)}` });
    if (addWood > 0) items.push({ kind: 'wood', label: `+${addWood}` });
    if (addStone > 0) items.push({ kind: 'stone', label: `+${addStone}` });
    if (addOre > 0) items.push({ kind: 'ore', label: `+${addOre}` });
    if (addShards > 0) items.push({ kind: 'starShards', label: `+${addShards}` });
    showLootBanner('Army Corps Spoils Collected', items);
  };

  const handleAutoDeployCorps = () => {
    sound.playClick();
    setState((prev) => {
      const curList = deriveCorpsFromState(prev);
      const hubs = getAllConqueredHubs(prev).filter((h) =>
        isDefendableSettlement(h.id, h.tier)
      );
      const sortedHubs = [...hubs].sort((a, b) => {
        const w = (t: string) => (t === 'capital' ? 3 : t === 'city' ? 2 : 1);
        return w(b.tier) - w(a.tier);
      });
      const isAir = hasAetherisUnlocked(prev);
      const isTerra = hasTerravoraUnlocked(prev);
      const deployCont: 'water' | 'earth' | 'air' = isAir
        ? 'air'
        : isTerra
        ? 'earth'
        : 'water';
      const nextList = curList.map((c, idx) => {
        if (idx < Math.min(3, sortedHubs.length)) {
          const hub = sortedHubs[idx];
          return {
            ...c,
            role: 'garrison' as const,
            continentId: (hub.continentId === 'air'
              ? 'air'
              : hub.continentId === 'earth'
              ? 'earth'
              : 'water') as 'water' | 'earth' | 'air',
            targetSettlementId: hub.id,
            targetMapX: hub.position[0],
            targetMapZ: hub.position[1],
            targetLocationLabel: hub.name,
            scavengeZoneId: null,
          };
        }
        if (idx === 3) {
          return {
            ...c,
            role: 'patrol' as const,
            continentId: deployCont,
            targetSettlementId: null,
            targetMapX: isAir ? 385 : isTerra ? 286 : -14,
            targetMapZ: isAir ? -295 : isTerra ? 108 : 18,
            targetLocationLabel: isAir
              ? 'Cloudspire Air-Lanes'
              : isTerra
              ? 'Sun-Stone Roads'
              : 'Reedford Crossing',
            scavengeZoneId: null,
          };
        }
        return {
          ...c,
          role: 'scavenge' as const,
          continentId: deployCont,
          targetSettlementId: null,
          targetMapX: isAir ? 385 : isTerra ? 416 : 28,
          targetMapZ: isAir ? -310 : isTerra ? 92 : -2,
          targetLocationLabel: isAir
            ? 'Fallen Crown Shatter Ring'
            : isTerra
            ? 'Coppervein & Sunforge Belt'
            : 'Lumenbrook Timberlands',
          scavengeZoneId: isAir
            ? 'air_shards_central'
            : isTerra
            ? 'ter_ore_sunforge'
            : 'pel_wood_lumen',
        };
      });
      const synced = syncLegacyTroopBucketsFromCorps(nextList, prev);
      return {
        ...prev,
        armyCorps: nextList,
        armyReserve: synced.armyReserve,
        armyTier2: synced.armyTier2,
        townGarrisons: synced.townGarrisons,
        mapPatrols: synced.mapPatrols,
      };
    });
    showToast('5 Corps auto-deployed (Garrison · Patrol · Scavenge)');
  };

  const handleSweepCampWithTroops = (settlement: SettlementDef) => {
    if (!isCampCleared(settlement.id, state)) {
      showToast('Clear this camp in battle first before Troop Sweeping!');
      return;
    }
    const sweepKey = `sweep_${settlement.id}`;
    const lastTs = state.salvagedNodes?.[sweepKey] ?? 0;
    const cooldownMs = 180_000;
    const remSec = Math.max(0, Math.ceil((cooldownMs - (Date.now() - lastTs)) / 1000));
    const useEnergyBypass = remSec > 0;
    if (useEnergyBypass && (state.energy ?? 0) < 25) {
      showToast(`Sweep ready in ${remSec}s (or 25⚡ to deploy now)`);
      return;
    }
    const req = getCampSweepRequirement(settlement.recommendedCp ?? 5000);
    const reservePower = getCombinedReservePower(state);
    if (reservePower < req.requiredTroopPower) {
      showToast(`Need ${req.requiredTroopPower} Reserve Troop Power (You: ${reservePower})`);
      return;
    }
    const bonusCrest = Math.random() < 0.55 ? TROOP_UNIT_IDS[Math.floor(Math.random() * TROOP_UNIT_IDS.length)] : null;
    const bonusCrystal = Math.random() < 0.15 ? 1 : 0;
    sound.playUpgrade();
    setState((prev) => {
      const crests = normalizeTroops(prev.classCrests);
      if (bonusCrest) crests[bonusCrest] = (crests[bonusCrest] ?? 0) + 1;
      return {
        ...prev,
        energy: useEnergyBypass ? Math.max(0, (prev.energy ?? 0) - 25) : prev.energy ?? 0,
        gold: prev.gold + req.gold,
        rerollTokens: (prev.rerollTokens ?? 0) + bonusCrystal,
        materials: {
          ...prev.materials,
          wood: (prev.materials.wood ?? 0) + req.wood,
          stone: (prev.materials.stone ?? 0) + req.stone,
          ore: (prev.materials.ore ?? 0) + req.ore,
        },
        classCrests: crests,
        salvagedNodes: {
          ...(prev.salvagedNodes ?? {}),
          [sweepKey]: Date.now(),
        },
      };
    });
    showLootBanner(
      `Troop Sweep: ${settlement.name}${useEnergyBypass ? ' (-25⚡)' : ''}`,
      [
        { kind: 'gold', label: `+${req.gold}` },
        { kind: 'wood', label: `+${req.wood}` },
        { kind: 'stone', label: `+${req.stone}` },
        { kind: 'ore', label: `+${req.ore}` },
      ],
      bonusCrest ? `+1 ${TROOP_UNITS[bonusCrest].name} Crest` : 'Cleared by Reserve Column'
    );
  };

  const handleActivateVanguardSiege = () => {
    if (state.siegeBuff) {
      sound.playClick();
      setState((prev) => {
        if (!prev.siegeBuff) return prev;
        const reserve = normalizeTroops(prev.armyReserve);
        for (const uid of TROOP_UNIT_IDS) {
          reserve[uid] += prev.siegeBuff.units[uid] ?? 0;
        }
        return { ...prev, armyReserve: reserve, siegeBuff: null };
      });
      showToast('Vanguard Siege support stood down (troops returned to Reserve)');
      return;
    }
    const built = buildVanguardSiegeBuff(state);
    if (!built) {
      showToast('Need at least 4 T1 Reserve soldiers to form a Vanguard Siege!');
      return;
    }
    sound.playUpgrade();
    setState((prev) => {
      const reserve = normalizeTroops(prev.armyReserve);
      for (const uid of TROOP_UNIT_IDS) {
        reserve[uid] = Math.max(0, reserve[uid] - (built.unitsUsed[uid] ?? 0));
      }
      return {
        ...prev,
        armyReserve: reserve,
        siegeBuff: {
          units: built.unitsUsed,
          soldiersCommitted: built.soldiersCommitted,
          bossHpCutPct: built.bossHpCutPct,
          shieldCutPct: built.shieldCutPct,
          label: built.label,
        },
      };
    });
    showToast(`Vanguard Ready! ${built.label} for your next Boss/Camp battle`);
  };

  const handleDefendOrRecaptureTown = (townId: string) => {
    const threat = state.townThreats?.[townId];
    if (!threat) return;
    const hub = CONTINENTS.flatMap((c) => c.settlements ?? []).find((s) => s.id === townId);
    const hubLv = state.settlementLevels?.[townId] ?? 1;
    const isCaptured = threat.status === 'captured';
    const reqTroops = isCaptured
      ? threat.requiredTroops ??
        getRecaptureRequiredTroops(hub?.tier ?? 'settlement', hubLv, townId, threat.factionId)
      : 0;
    const reserveCount = getTotalTroopCount(normalizeTroops(state.armyReserve));
    const deployedTroops = isCaptured ? Math.min(reserveCount, reqTroops) : 0;
    const underStrength = isCaptured && reserveCount < reqTroops;

    const faction = RAID_FACTIONS[threat.factionId];
    const campName = getCampDisplayName(threat.sourceCampId ?? getSourceCampForTown(townId));
    const cpScale = isCaptured ? (underStrength ? 1.15 : 1.02) : 0.9;
    const cp = Math.max(550, Math.round((hub?.recommendedCp ?? 950) * cpScale));
    const enemyLevel = Math.max(
      12,
      Math.min(
        30,
        (hub?.enemyLevel ?? inferEnemyLevelFromPower(hub?.recommendedCp ?? 1000)) +
          (isCaptured && underStrength ? 2 : 0)
      )
    );
    const bossStats = getEnemyStatsForEncounter(enemyLevel, cp, 'regular');
    const originTab: NavTab =
      activeTab === 'portal' ? (returnDestRef.current?.tab ?? 'map') : activeTab;
    setReturnDestination({
      tab: originTab,
      focusedTownId: originTab === 'map' ? townId : undefined,
    });
    sound.playSkill(state.heroClass);
    setMapExpanded(false);
    setState((prev) => ({ ...prev, currentContinentId: 'water' }));
    if (underStrength) {
      showToast(
        `Hero Vanguard Assault on ${hub?.name ?? townId} (${deployedTroops}/${reqTroops} Troops)`
      );
    }
    setTrialStage({
      id: 4,
      code: isCaptured ? 'RCAP' : 'RAID',
      name: hub?.name ?? townId,
      biome: 'ruins',
      element: faction.element === 'Chaos' ? 'Shadow' : faction.element,
      enemyLevel,
      recommendedCp: cp,
      enemyName: faction.enemyName,
      bossName: faction.bossName,
      enemyHp: bossStats.hp,
      enemyAtk: bossStats.atk,
      goldReward: Math.max(30, Math.round(cp * 0.04)),
      expReward: Math.max(40, Math.round(cp * 0.05)),
      shardReward: 5,
      woodReward: 4,
      stoneReward: 4,
      continentId: 'water',
      locationId: townId,
      threatTownId: townId,
      threatFactionId: threat.factionId,
      threatRecaptureTroops: deployedTroops,
      encounterLabel: isCaptured
        ? `Recaptured ${hub?.name ?? 'Town'} from ${campName}!`
        : `Defended ${hub?.name ?? 'Town'}!`,
      enemyTier: faction.tier,
      bossTier: faction.tier,
      bossArchetype: faction.archetype,
      bossElement: faction.element,
    });
    setActiveTab('portal');
  };

  const handleDiscoverMercenary = useCallback((mercId: string) => {
    setState((prev) => {
      if ((prev.discoveredMercenaries ?? []).includes(mercId)) return prev;
      return {
        ...prev,
        discoveredMercenaries: [...(prev.discoveredMercenaries ?? []), mercId],
      };
    });
  }, []);

  const handleHuntMercenary = (merc: MercenaryDef, opts?: { isAmbush?: boolean }) => {
    sound.playSkill(state.heroClass);
    const originTab: NavTab =
      activeTabRef.current === 'portal'
        ? (returnDestRef.current?.tab ?? 'mercenaries')
        : activeTabRef.current;
    setReturnDestination({ tab: originTab });
    setMapExpanded(false);
    setActiveDungeonRun(null);
    const heat = Math.max(0, Math.min(5, Math.round(state.bountyHeat ?? 1)));
    const huntingCount = (state.activeMercenaries ?? []).filter((m) => m.mode === 'hunting').length;
    const scaled = getMercenaryScaledRewards(merc, heat, huntingCount);

    const mercCont = getMercenaryContinentId(merc.sealId);
    setState((prev) => ({
      ...prev,
      currentContinentId: mercCont,
      discoveredMercenaries: (prev.discoveredMercenaries ?? []).includes(merc.id)
        ? prev.discoveredMercenaries
        : [...(prev.discoveredMercenaries ?? []), merc.id],
    }));
    const bossStats = getEnemyStatsForEncounter(merc.enemyLevel, merc.recommendedCp, 'regular');
    const isIronSeal = mercCont === 'earth';
    const isBronzeSeal = mercCont === 'air';
    const sealCodeMap: Record<MercenaryDef['sealId'], string> = {
      copper_1: 'CS-I',
      copper_2: 'CS-II',
      copper_3: 'CS-III',
      iron_1: 'IS-I',
      iron_2: 'IS-II',
      iron_3: 'IS-III',
      bronze_1: 'BS-I',
      bronze_2: 'BS-II',
      bronze_3: 'BS-III',
    };
    const sealCode = sealCodeMap[merc.sealId] ?? 'CS-I';
    const bossArchetype = isBronzeSeal
      ? merc.weaponStyle === 'halberd'
        ? 'general'
        : merc.weaponStyle === 'staff'
        ? 'cantor'
        : 'sentinel'
      : isIronSeal
      ? merc.weaponStyle === 'halberd'
        ? 'siege'
        : merc.weaponStyle === 'staff'
        ? 'cenotaph'
        : 'sentinel'
      : 'corsair';
    const enemyHp = isBronzeSeal
      ? Math.round(bossStats.hp * 1.35)
      : isIronSeal
      ? Math.round(bossStats.hp * 1.24)
      : bossStats.hp;
    const enemyAtk = isBronzeSeal
      ? Math.round(bossStats.atk * 1.26)
      : isIronSeal
      ? Math.round(bossStats.atk * 1.18)
      : bossStats.atk;
    setTrialStage({
      id: isBronzeSeal ? 102 : isIronSeal ? 52 : 22,
      code: sealCode,
      name: opts?.isAmbush ? `${merc.name} Ambush` : `${merc.name} Contract`,
      biome: merc.biome,
      element: merc.element,
      enemyLevel: merc.enemyLevel,
      recommendedCp: merc.recommendedCp,
      enemyName: isIronSeal ? 'Iron Covenant Guard' : 'Guild Sell-Sword',
      bossName: `${merc.name}, ${merc.title}`,
      enemyHp,
      enemyAtk,
      goldReward: scaled.gold,
      expReward: scaled.exp,
      shardReward: scaled.shards,
      sealReward: scaled.seals,
      continentId: mercCont,
      locationId: merc.patrolNodes[0] ?? (isIronSeal ? 'sandstone_crossing' : 'valenport'),
      mercenaryId: merc.id,
      isMercenaryAmbush: Boolean(opts?.isAmbush),
      mercenaryRewardMult: scaled.multiplier,
      encounterLabel: `Mercenary Vanquished: ${merc.name}! (+${scaled.gold}G · +${scaled.seals} Seals · ${scaled.multiplier}×)`,
      enemyTier: 'boss',
      bossTier: 'boss',
      bossArchetype,
      bossElement: merc.element,
    });
    setActiveTab('portal');
  };
  huntMercenaryRef.current = handleHuntMercenary;

  const handleBribeMercenary = (merc: MercenaryDef) => {
    const heat = Math.max(0, Math.min(5, Math.round(state.bountyHeat ?? 1)));
    const cost = getMercenaryBribeCost(merc, heat, state.level);
    if (state.gold < cost) {
      showToast(`Need ${cost.toLocaleString()}G to pay off ${merc.name}`);
      return;
    }
    const truceMs = getMercTruceDurationMs(merc);
    const truceMin = Math.round(truceMs / 60000);
    const truceUntil = Date.now() + truceMs;
    sound.playUpgrade();
    setState((prev) => {
      const nextBribed = {
        ...(prev.bribedMercenaries ?? {}),
        [merc.id]: truceUntil,
      };
      const nextTrackers = (prev.activeMercenaries ?? []).map((t) =>
        t.id === merc.id ? { ...t, mode: 'truce' as const, alertLevel: 0 as const } : t
      );
      return {
        ...prev,
        gold: prev.gold - cost,
        bribedMercenaries: nextBribed,
        activeMercenaries: nextTrackers,
      };
    });
    showToast(`Truce sealed! ${merc.name} won't target you for ${truceMin}m.`);
  };

  const handlePayOffBounty = () => {
    const heat = Math.max(0, Math.min(5, Math.round(state.bountyHeat ?? 1)));
    const cost = getBountyPayoffCost(heat, state.level);
    if (heat <= 0 || state.gold < cost) {
      if (state.gold < cost) showToast(`Need ${cost.toLocaleString()}G to clear bounty`);
      return;
    }
    sound.playUpgrade();
    setState((prev) => {
      const nextState: GameState = {
        ...prev,
        gold: prev.gold - cost,
        bountyHeat: 0,
      };
      return {
        ...nextState,
        activeMercenaries: isPrologueCleared(nextState)
          ? syncActiveMercenaries(nextState)
          : [],
      };
    });
    showToast('All Bounties Cleared! Heat dropped to 0/5.');
  };

  const handleProvokeBounty = () => {
    const heat = Math.max(0, Math.min(5, Math.round(state.bountyHeat ?? 1)));
    if (heat >= 5) return;
    sound.playClick();
    const nextHeat = Math.min(5, heat + 1);
    setState((prev) => {
      const nextState: GameState = {
        ...prev,
        bountyHeat: nextHeat,
      };
      return {
        ...nextState,
        activeMercenaries: isPrologueCleared(nextState)
          ? syncActiveMercenaries(nextState)
          : [],
      };
    });
    showToast(`Bounty Heat raised (${nextHeat}/5 active hunters on World Map)!`);
  };

  const handleBattleDefeat = useCallback(
    (info: {
      isMercenary: boolean;
      mercenaryId?: string;
      isAmbush?: boolean;
      enemyName: string;
    }) => {
      if (!info.isMercenary) {
        const isWarDefeat = Boolean(trialStage?.code?.startsWith('WAR W'));
        let warGoldLost = 0;
        let warOreLost = 0;
        let warWoodLost = 0;
        let warStoneLost = 0;
        setState((prev) => {
          const reserve = normalizeTroops(prev.armyReserve);
          if (prev.siegeBuff) {
            for (const uid of TROOP_UNIT_IDS) {
              reserve[uid] += prev.siegeBuff.units[uid] ?? 0;
            }
          }
          if (!isWarDefeat || !prev.activeFactionWar) {
            return prev.siegeBuff
              ? { ...prev, armyReserve: reserve, siegeBuff: null }
              : prev;
          }

          const breakdown = computeWarTroopBreakdown(prev, prev.activeFactionWar);
          const nextWar = resolveWarWaveAfterBattle(
            prev.activeFactionWar,
            breakdown.effectivePower,
            false
          );

          // Real war defeat consequences when walls collapse!
          if (nextWar.phase === 'defeat') {
            const isCapital = nextWar.targetNodeId === 'valenport';
            warGoldLost = isCapital
              ? Math.min(3500, Math.round(prev.gold * 0.30))
              : Math.min(1500, Math.round(prev.gold * 0.15));

            let nextLiberated = prev.liberatedNodes;
            let lostFootholdId: string | undefined;
            let troopsLost = 0;

            if (isCapital) {
              warOreLost = Math.floor(prev.materials.ore * 0.25);
              warWoodLost = Math.floor((prev.materials.wood ?? 0) * 0.25);
              warStoneLost = Math.floor((prev.materials.stone ?? 0) * 0.25);

              for (const uid of TROOP_UNIT_IDS) {
                const casualties = Math.floor((reserve[uid] ?? 0) * 0.25);
                if (casualties > 0) {
                  reserve[uid] = Math.max(0, reserve[uid] - casualties);
                  troopsLost += casualties;
                }
              }

              // Sacking the capital also costs 1 liberated non-capital foothold town
              const candidates = prev.liberatedNodes.filter((id) => id !== 'valenport');
              if (candidates.length > 0) {
                lostFootholdId = candidates[candidates.length - 1];
                nextLiberated = prev.liberatedNodes.filter((id) => id !== lostFootholdId);
              }
            } else {
              nextLiberated = prev.liberatedNodes.filter((id) => id !== nextWar.targetNodeId);
            }

            const repPenalty = isCapital ? 80 : 40;
            const nextRep = Math.max(0, (prev.continentRep?.[nextWar.continentId] ?? 0) - repPenalty);
            const footholdLabel = lostFootholdId
              ? CONTINENTS.flatMap((c) => c.settlements ?? []).find((n) => n.id === lostFootholdId)?.name ?? lostFootholdId
              : null;

            const captureMsg = isCapital
              ? `💀 ${nextWar.targetName} Capital SACKED! -${warGoldLost.toLocaleString()}G, -${warOreLost} Ore/-${warWoodLost} Wood/-${warStoneLost} Stone, -${troopsLost} Troops, -${repPenalty} Rep${footholdLabel ? `, & ${footholdLabel} lost` : ''}!`
              : `🏴 ${nextWar.targetName} CAPTURED by ${nextWar.factionName}! Re-liberate it on the World Map! (-${warGoldLost.toLocaleString()}G, -${repPenalty} Rep)`;

            showToast(captureMsg);
            return {
              ...prev,
              armyReserve: reserve,
              siegeBuff: null,
              gold: Math.max(0, prev.gold - warGoldLost),
              materials: isCapital
                ? {
                    ...prev.materials,
                    ore: Math.max(0, prev.materials.ore - warOreLost),
                    wood: Math.max(0, (prev.materials.wood ?? 0) - warWoodLost),
                    stone: Math.max(0, (prev.materials.stone ?? 0) - warStoneLost),
                  }
                : prev.materials,
              liberatedNodes: nextLiberated,
              continentRep: {
                ...(prev.continentRep ?? {}),
                [nextWar.continentId]: nextRep,
              },
              activeFactionWar: {
                ...nextWar,
                battleLog: [captureMsg, ...nextWar.battleLog.slice(0, 8)],
              },
            };
          }

          showToast(`Wall breached during Wave ${nextWar.currentWave}! (${nextWar.wallIntegrity}/${nextWar.wallMax} left)`);
          return {
            ...prev,
            armyReserve: reserve,
            siegeBuff: null,
            activeFactionWar: nextWar,
          };
        });
        if (isWarDefeat) {
          setShowFactionWarModal(true);
        }
        return {
          goldLost: warGoldLost,
          oreLost: warOreLost,
          woodLost: warWoodLost,
          stoneLost: warStoneLost,
        };
      }
      const goldLost = Math.min(Math.round(state.gold * 0.08), 450);
      const oreLost = Math.min(Math.floor(state.materials.ore * 0.08), 6);
      const woodLost = Math.min(Math.floor((state.materials.wood ?? 0) * 0.06), 12);
      const stoneLost = Math.min(Math.floor((state.materials.stone ?? 0) * 0.06), 12);
      const now = Date.now();
      setState((prev) => {
        const reserve = normalizeTroops(prev.armyReserve);
        if (prev.siegeBuff) {
          for (const uid of TROOP_UNIT_IDS) {
            reserve[uid] += prev.siegeBuff.units[uid] ?? 0;
          }
        }
        return {
          ...prev,
          gold: Math.max(0, prev.gold - goldLost),
          materials: {
            ...prev.materials,
            ore: Math.max(0, prev.materials.ore - oreLost),
            wood: Math.max(0, (prev.materials.wood ?? 0) - woodLost),
            stone: Math.max(0, (prev.materials.stone ?? 0) - stoneLost),
          },
          armyReserve: reserve,
          siegeBuff: null,
          mercAmbushGraceUntil: now + 240_000,
          activeMercenaries: (prev.activeMercenaries ?? []).map((t) => ({
            ...t,
            alertLevel: 0,
          })),
        };
      });
      return { goldLost, oreLost, woodLost, stoneLost };
    },
    [state.gold, state.materials.ore, state.materials.stone, state.materials.wood]
  );

  const handleTrackMercenaryOnMap = (mercId: string) => {
    sound.playClick();
    setTrackedMercenaryId(mercId);
    setActiveTab('map');
  };

  const handleHuntOrderNode = (node: OrderNodeDef) => {
    if (node.huntActionKind === 'harbinger_water') {
      handleBattleContinent(CONTINENTS[0]);
      return;
    }
    if (node.huntActionKind === 'harbinger_earth') {
      if (!hasTerravoraUnlocked(state)) {
        showToast('Terravora remains sealed beyond the storm-wall.');
        return;
      }
      handleBattleContinent(CONTINENTS[1]);
      return;
    }
    if (node.huntActionKind === 'solstice') {
      const solsticeSettlement = CONTINENTS[0].settlements?.find((s) => s.id === 'solstice_harbor');
      if (
        solsticeSettlement &&
        (state.highestStage >= 35 ||
          state.liberatedNodes.includes('amberfin_pier') ||
          state.liberatedNodes.includes('solstice_harbor'))
      ) {
        sound.playSkill(state.heroClass);
        setReturnDestination({ tab: 'order' });
        setMapExpanded(false);
        setActiveDungeonRun(null);
        const cp = solsticeSettlement.recommendedCp ?? 26000;
        const enemyLevel = solsticeSettlement.enemyLevel ?? 30;
        const bossStats = getEnemyStatsForEncounter(enemyLevel, cp, 'regular');
        setTrialStage({
          id: 37,
          code: 'ORD-II',
          name: solsticeSettlement.name,
          biome: 'shrine',
          element: 'Ash',
          enemyLevel,
          recommendedCp: cp,
          enemyName: 'Pyrebound Vanguard',
          bossName: solsticeSettlement.bossName ?? 'Pyra, Cinder Warlord',
          enemyHp: bossStats.hp,
          enemyAtk: bossStats.atk,
          goldReward: Math.max(240, Math.round(cp * 0.015)),
          expReward: Math.max(420, Math.round(cp * 0.028)),
          shardReward: 16,
          continentId: 'water',
          locationId: solsticeSettlement.id,
          liberateNodeId: solsticeSettlement.id,
          orderNodeId: node.id,
          encounterLabel: 'General Pyra Vanquished!',
          enemyTier: 'boss',
          bossTier: 'boss',
          bossArchetype: 'general',
          bossElement: 'Ash',
          isGeneralBoss: true,
        });
        setActiveTab('portal');
        return;
      }
      setFocusedWorldTownId('solstice_harbor');
      setActiveTab('map');
      showToast('Reach Amberfin Pier or Pelagos I-13 to breach Solstice Harbor!');
      return;
    }
    if (node.huntActionKind === 'nyxor_abyssal_ascent') {
      if (!isAbyssalMawErratic(state)) {
        showToast('Reclaim Terravora (II-25) to trigger the Erratic Umbral Maelstrom breach!');
        return;
      }
      const nextTier = Math.min(
        3,
        Math.max(1, (state.abyssalAscentTierCleared ?? 0) + 1)
      ) as AbyssalAscentTier;
      handleChallengeAbyssalAscent(nextTier);
      return;
    }
    if (node.huntActionKind === 'malakor_envoy') {
      sound.playSkill(state.heroClass);
      setReturnDestination({ tab: 'order' });
      setMapExpanded(false);
      setActiveDungeonRun(null);
      const cp = 16500;
      const enemyLevel = 22;
      const bossStats = getEnemyStatsForEncounter(enemyLevel, cp, 'regular');
      setTrialStage({
        id: 28,
        code: 'HARB',
        name: 'Astral Rift Ambush',
        biome: 'shrine',
        element: 'Void',
        enemyLevel,
        recommendedCp: cp,
        enemyName: 'Rift-Tethered Cultist',
        bossName: `${node.revealedName}, ${node.title}`,
        enemyHp: bossStats.hp,
        enemyAtk: bossStats.atk,
        goldReward: Math.max(220, Math.round(cp * 0.016)),
        expReward: Math.max(380, Math.round(cp * 0.025)),
        shardReward: 14,
        continentId: 'water',
        locationId: 'glass_tide_cathedral',
        orderNodeId: node.id,
        encounterLabel: hasTerravoraUnlocked(state)
          ? `Harbinger ${node.revealedName} Vanquished!`
          : `Harbinger ${node.revealedName} Escaped East Toward Terravora!`,
        enemyTier: 'boss',
        bossTier: 'boss',
        bossArchetype: 'general',
        bossElement: 'Chaos',
        isGeneralBoss: true,
      });
      setActiveTab('portal');
    }
  };

  const handleManualSave = () => {
    const savedAt = Date.now();
    const stamped: GameState = { ...state, lastSavedAt: savedAt };
    setState(stamped);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(stamped));
    } catch {
      // ignore quota
    }
    sound.playUpgrade();
    showToast('Progress saved!');
  };

  const handleSaveSlot = (slot: number) => {
    const savedAt = Date.now();
    const stamped: GameState = { ...state, lastSavedAt: savedAt };
    setState(stamped);
    try {
      localStorage.setItem(`pixel_realms_slot_${slot}`, JSON.stringify(stamped));
      localStorage.setItem(SAVE_KEY, JSON.stringify(stamped));
    } catch {
      // ignore quota
    }
    sound.playUpgrade();
    showToast(`Saved to Slot ${slot}`);
  };

  const handleLoadSlot = (slot: number) => {
    try {
      const raw =
        localStorage.getItem(`pixel_realms_slot_${slot}`) ??
        localStorage.getItem(`sword_x_staff_slot_${slot}`);
      if (!raw) {
        showToast(`Slot ${slot} is empty`);
        return;
      }
      const loaded = parseSavedState(raw);
      if (!loaded) {
        showToast(`Slot ${slot} data invalid`);
        return;
      }
      setState(loaded);
      setTrialStage(null);
      sound.playUpgrade();
      showToast(`Loaded Slot ${slot}`);
    } catch {
      showToast('Failed to load slot');
    }
  };

  const handleImportSave = (rawJson: string): boolean => {
    const preset = resolveGameCodePreset(rawJson);
    const loaded = preset ?? parseSavedState(rawJson);
    if (!loaded) return false;
    const stamped = { ...loaded, lastSavedAt: Date.now() };
    setState(stamped);
    setTrialStage(null);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(stamped));
    } catch {
      // ignore
    }
    sound.playUpgrade();
    showToast(preset ? `Loaded Game Code: ${rawJson.trim().toUpperCase()}!` : 'Save restored!');
    return true;
  };

  const canUpgradeAnySkill = SKILLS.some((s) => {
    if (s.origin === 'Dark' || (!s.isCrossClass && s.classType !== state.heroClass)) return false;
    const maxSkillLv = getMaxSkillLevel(state);
    const maxSkillRarity = getMaxSkillRarity(state);
    const unlocked = state.unlockedSkills.includes(s.id);
    if (unlocked) {
      const lv = state.skillLevels[s.id] ?? 1;
      const canLevel =
        lv < maxSkillLv &&
        state.skillEssence >= getSkillUpgradeEssenceCost(lv) &&
        state.gold >= getSkillUpgradeGoldCost(lv);
      const rarity = state.skillRarities?.[s.id] ?? getDefaultSkillRarity(s);
      const stars = state.skillStars?.[s.id] ?? 0;
      const shards = state.skillShards[s.id] ?? 0;
      const ascCost = getSkillAscensionCost(rarity, stars);
      const canAffordAsc =
        shards >= ascCost.shards &&
        state.skillEssence >= ascCost.skillEssence &&
        state.gold >= ascCost.gold &&
        state.starShards >= ascCost.starShards;
      const canAscend =
        stars < SKILL_MAX_STARS
          ? canAffordAsc
          : Boolean(getNextSkillRarity(rarity, maxSkillRarity)) && canAffordAsc;
      return canLevel || canAscend;
    }
    const shardCost = s.unlockCostShards || 5;
    return (state.skillShards[s.id] ?? 0) >= shardCost;
  });

  const canUpgradeFamiliar =
    state.familiarUnlocked &&
    FAMILIARS.some((fam) => {
      const maxFamLv = getMaxFamiliarLevel(state);
      const lv = state.ownedFamiliars[fam.id] ?? 0;
      if (lv <= 0) {
        return (
          isFamiliarMilestoneUnlocked(fam, state) &&
          (state.materials.spiritDew ?? 0) >= (fam.hatchCost.spiritDew ?? 0) &&
          (state.materials.soulFruit ?? 0) >= (fam.hatchCost.soulFruit ?? 0) &&
          state.gold >= (fam.hatchCost.gold ?? 0)
        );
      }
      if (lv < maxFamLv) {
        const trainCost = getFamiliarTrainCost(lv);
        if (
          state.gold >= trainCost.gold &&
          (state.materials.spiritDew ?? 0) >= trainCost.spiritDew &&
          (state.materials.soulFruit ?? 0) >= trainCost.soulFruit &&
          state.starShards >= trainCost.starShards
        ) {
          return true;
        }
      }
      return getFamiliarSkillTree(fam.id).some((node) => {
        if (!isFamiliarNodeUnlocked(fam.id, node, state.familiarSkillTrees, lv)) return false;
        const rank = getFamiliarNodeRank(state.familiarSkillTrees, fam.id, node.id);
        if (rank >= node.maxRank) return false;
        const cost = getFamiliarSkillCost(node, rank);
        return (
          (state.materials.spiritDew ?? 0) >= cost.spiritDew &&
          (state.materials.soulFruit ?? 0) >= cost.soulFruit &&
          state.starShards >= cost.starShards
        );
      });
    });

  const readyQuestsCount = getActiveQuests(state).filter(
    (q) => !state.claimedQuests.includes(q.id) && getQuestMetricValue(state, q.metric) >= q.target
  ).length;
  const hasQuestAlert = readyQuestsCount > 0;
  const todaySweepKey = getEffectiveDailyKey(state);
  const sameSweepDay = state.dailyBountiesDay === todaySweepKey;
  const claimedSweepBounties = sameSweepDay ? state.claimedDailyBounties ?? [] : [];
  const sweepProg = sameSweepDay ? state.dailyBountyProgress ?? {} : {};
  const readyBountiesCount = getActiveDailyBounties(state).filter(
    (b) => !claimedSweepBounties.includes(b.id) && (sweepProg[b.metric] ?? 0) >= b.target
  ).length;
  const sweepWagon = getWagonIncomeSummary(state);
  const sweepWagonReady =
    sweepWagon.pendingGold >= 2 ||
    sweepWagon.pendingExp >= 2 ||
    sweepWagon.pendingOre > 0 ||
    sweepWagon.pendingEssence > 0 ||
    sweepWagon.pendingShards > 0;
  const claimableDailyCount = readyQuestsCount + readyBountiesCount + (sweepWagonReady ? 1 : 0);

  const prologueCleared = isPrologueCleared(state);
  const act1FinaleCleared = isAct1FinaleCleared(state);

  const selectTab = (tab: NavTab) => {
    if (
      !prologueCleared &&
      (tab === 'map' ||
        tab === 'arena' ||
        tab === 'mercenaries' ||
        tab === 'order' ||
        tab === 'reputation' ||
        tab === 'auction' ||
        tab === 'coop')
    ) {
      sound.playClick();
      showToast('Break the siege of Valenport to access the coastal routes!');
      return;
    }
    if (tab === 'auction' && !act1FinaleCleared) {
      sound.playClick();
      showToast('Clear the Act I Finale to unlock the Crystal Auction House!');
      return;
    }
    if (tab === 'coop' && !hasTerravoraUnlocked(state)) {
      sound.playClick();
      showToast('Co-op Raids unlock in Act II (Terravora)!');
      return;
    }
    sound.playClick();
    setActiveTab(tab);
  };

  const hasSanctuaryAlert =
    state.prayerSeals > 0 ||
    ((state.specialPrayerSeals ?? 0) > 0 && hasTerravoraUnlocked(state)) ||
    state.dailyFreePrayerDay !== getTodayDayKey() ||
    Date.now() - state.lastIdleCollectAt > 30 * 1000;
  const hasWorldAlert = prologueCleared && Object.keys(state.townThreats ?? {}).length > 0;
  const isMapViewVisible = activeTab === 'map';
  const isWorldMapPaused =
    !isMapViewVisible ||
    Boolean(trialStage) ||
    Boolean(activeDungeonRun) ||
    drawer !== 'none' ||
    Boolean(selectedSlot);

  const _act2Unlocked = hasTerravoraUnlocked(state);
  const _act3Unlocked = hasAetherisUnlocked(state);
  const _actTier: 1 | 2 | 3 = _act3Unlocked ? 3 : _act2Unlocked ? 2 : 1;
  return (
    <GameActContext.Provider
      value={{
        actTier: _actTier,
        act2Unlocked: _act2Unlocked,
        act3Unlocked: _act3Unlocked,
      }}
    >
    <div
      className={`h-[100dvh] flex flex-col overflow-hidden bg-[#131720] bg-halftone-dark text-[#EEF2F7] ${
        deviceProfile.isCompactUi
          ? 'pb-[calc(52px+env(safe-area-inset-bottom))] lg:pb-1.5'
          : 'pb-[calc(62px+env(safe-area-inset-bottom))] lg:pb-1.5'
      }`}
    >
      <header className="hidden lg:flex w-full max-w-6xl mx-auto px-4 xl:px-6 pt-2 pb-1.5 items-center justify-between gap-3 xl:gap-6 shrink-0">
        <span className="inline-flex items-center gap-2 shrink-0">
          <SwordStaffCrestIcon size={20} />
          <span className="text-sm xl:text-base font-bold font-logo tracking-wide text-white whitespace-nowrap drop-shadow-[0_2px_0_#0A0D12]">
            Pixel Realms
          </span>
        </span>

        <nav className="flex-1 min-w-0 flex items-center justify-center gap-3 xl:gap-5 text-[11px] xl:text-xs font-bold font-pixel text-slate-400 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => selectTab('character')}
            className={`whitespace-nowrap shrink-0 ${
              activeTab === 'character' ? 'text-[#B9D86A]' : 'hover:text-[#B9D86A]'
            }`}
          >
            Hero
          </button>
          <button
            type="button"
            onClick={() => selectTab('map')}
            className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
              !prologueCleared
                ? 'opacity-45 hover:opacity-70 text-slate-500'
                : activeTab === 'map'
                ? 'text-sky-300'
                : 'hover:text-[#B9D86A]'
            }`}
          >
            {!prologueCleared && <Lock className="w-3 h-3" />}
            <span>World Map</span>
          </button>
          <button
            type="button"
            onClick={() => selectTab('settlement')}
            className={`whitespace-nowrap shrink-0 ${
              activeTab === 'settlement'
                ? 'text-pink-300'
                : 'hover:text-[#B9D86A]'
            }`}
          >
            Town
          </button>
          <button
            type="button"
            onClick={() => selectTab('sanctuary')}
            className={`whitespace-nowrap shrink-0 ${
              activeTab === 'sanctuary'
                ? 'text-emerald-300'
                : 'text-emerald-200/80 hover:text-emerald-300'
            }`}
          >
            Sanctuary
          </button>
          <button
            type="button"
            onClick={() => selectTab('reputation')}
            className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
              !prologueCleared
                ? 'opacity-45 hover:opacity-70 text-slate-500'
                : activeTab === 'reputation'
                ? 'text-amber-300'
                : 'text-amber-200/80 hover:text-amber-300'
            }`}
          >
            {!prologueCleared && <Lock className="w-3 h-3" />}
            <span>Reputation</span>
          </button>
          <button
            type="button"
            onClick={() => selectTab('auction')}
            className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
              !prologueCleared || !act1FinaleCleared
                ? 'opacity-45 hover:opacity-70 text-slate-500'
                : activeTab === 'auction'
                ? 'text-cyan-300'
                : 'text-cyan-200/80 hover:text-cyan-300'
            }`}
          >
            {(!prologueCleared || !act1FinaleCleared) && <Lock className="w-3 h-3" />}
            <span>Auction</span>
          </button>
          <button
            type="button"
            onClick={() => selectTab('arena')}
            className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
              !prologueCleared
                ? 'opacity-45 hover:opacity-70 text-slate-500'
                : activeTab === 'arena'
                ? 'text-amber-300'
                : 'text-amber-200/80 hover:text-amber-300'
            }`}
          >
            {!prologueCleared && <Lock className="w-3 h-3" />}
            <span>Directory</span>
          </button>
          <button
            type="button"
            onClick={() => selectTab('tome')}
            className={`whitespace-nowrap shrink-0 ${
              activeTab === 'tome' ||
              activeTab === 'codex' ||
              activeTab === 'mercenaries' ||
              activeTab === 'order'
                ? 'text-[#B9D86A]'
                : 'hover:text-[#B9D86A]'
            }`}
          >
            Tome
          </button>
        </nav>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setActiveTab('portal');
          }}
          className="px-3.5 xl:px-4 py-1.5 rounded-lg bg-[#B9D86A] text-[#0B0E14] text-xs font-extrabold font-pixel whitespace-nowrap shrink-0"
        >
          Battle
        </button>
      </header>

      <div className="shrink-0">
        <ResourceHeaderBar
          state={state}
          onSmeltRefinedOre={handleSmeltRefinedOre}
          onBuyOre={handleBuyOre}
          onClaimAllDaily={handleClaimAllDaily}
          claimableDailyCount={claimableDailyCount}
          onOpenInventory={() => {
            setInventoryInitialTab('resources');
            setInventoryOpen(true);
          }}
          onToggleMusic={() => {
            setState((p) => {
              const next = p.musicEnabled === false;
              sound.setMusicEnabled(next);
              if (next) sound.unlockAudio();
              return { ...p, musicEnabled: next };
            });
          }}
        />
      </div>

      <main
        className={`flex-1 min-h-0 w-full max-w-6xl mx-auto flex flex-col overflow-hidden ${
          deviceProfile.isCompactUi
            ? 'px-1.5 pt-1 pb-0.5 sm:px-2.5 sm:pt-1.5 lg:px-5 lg:pt-1.5'
            : 'px-2.5 pt-1.5 pb-1 lg:px-5 lg:pt-2'
        }`}
      >
        {activeTab !== 'portal' && activeTab !== 'coop' && (() => {
          const alertHunters = (state.activeMercenaries ?? []).filter(
            (t) => t.mode === 'hunting' && (t.alertLevel ?? 0) >= 1
          );
          if (alertHunters.length === 0) return null;
          const topHunter = [...alertHunters].sort(
            (a, b) => (b.alertLevel ?? 0) - (a.alertLevel ?? 0)
          )[0];
          const mercDef = getMercenaryById(topHunter.id);
          if (!mercDef) return null;
          const isUrgent = (topHunter.alertLevel ?? 0) >= 2;
          const bribeCost = getMercenaryBribeCost(mercDef, state.bountyHeat ?? 1, state.level);
          return (
            <div
              className={`mb-1.5 py-1.5 shrink-0 rounded-xl border-2 px-3 flex items-center justify-between gap-2 flex-wrap shadow-lg ${
                isUrgent
                  ? 'bg-rose-950/90 border-rose-500 text-rose-100'
                  : 'bg-amber-950/85 border-amber-400/85 text-amber-100'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-extrabold font-pixel truncate">
                  {isUrgent
                    ? `⚠ DANGER 2/2: ${mercDef.name} closing in!`
                    : `⚠ ALERT 1/2: ${mercDef.name} nearby`}
                </div>
                <div className="text-[10px] font-mono-num opacity-85 truncate">
                  Lv.{mercDef.enemyLevel} · {mercDef.recommendedCp.toLocaleString()} Power
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={state.gold < bribeCost}
                  onClick={() => handleBribeMercenary(mercDef)}
                  className="px-2.5 py-1 rounded-lg bg-cyan-950 border border-cyan-400/70 text-cyan-200 hover:bg-cyan-900 disabled:opacity-45 text-[10px] font-extrabold whitespace-nowrap"
                >
                  Pay Off ({bribeCost.toLocaleString()}G)
                </button>
                <button
                  type="button"
                  onClick={() => handleHuntMercenary(mercDef)}
                  className="px-2.5 py-1 rounded-lg bg-[#B9D86A] border border-[#0B0E14] text-[#0B0E14] text-[10px] font-extrabold whitespace-nowrap"
                >
                  Intercept
                </button>
              </div>
            </div>
          );
        })()}

        {activeTab !== 'portal' && activeTab !== 'map' && activeTab !== 'coop' && (() => {
          const threats = Object.values(state.townThreats ?? {});
          if (threats.length === 0) return null;
          const allSettlements = CONTINENTS.flatMap((c) => c.settlements ?? []);
          const sortedThreats = [...threats].sort((a, b) => {
            if (a.status === b.status) return 0;
            return a.status === 'captured' ? -1 : 1;
          });
          const reserveCount = getTotalTroopCount(normalizeTroops(state.armyReserve));
          return (
            <div className="mb-1.5 shrink-0 max-h-24 overflow-y-auto rounded-xl border-2 border-rose-500/80 bg-[#1B0D14]/95 px-3 py-1.5 shadow-lg flex flex-col gap-1">
              {sortedThreats.map((threat) => {
                const hub = allSettlements.find((s) => s.id === threat.townId);
                if (!hub) return null;
                const faction = RAID_FACTIONS[threat.factionId];
                const isCaptured = threat.status === 'captured';
                const hubLv = state.settlementLevels?.[threat.townId] ?? 1;
                const reqTroops =
                  threat.requiredTroops ??
                  getRecaptureRequiredTroops(hub.tier, hubLv, hub.id, threat.factionId);
                const garCount = getTotalTroopCount(
                  normalizeTroops(state.townGarrisons?.[threat.townId])
                );
                return (
                  <div
                    key={threat.townId}
                    className="flex items-center justify-between gap-2 flex-wrap"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <FactionThreatLogo factionId={threat.factionId} size={22} />
                      <div className="min-w-0">
                        <div className="text-[11px] font-extrabold font-pixel text-white truncate flex items-center gap-1.5">
                          <span
                            className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-[9px]"
                            style={{ color: faction.accentHex }}
                          >
                            {isCaptured ? 'CAPTURED' : 'RAID'}
                          </span>
                          <span className="truncate">{hub.name}</span>
                        </div>
                        <div className="text-[10px] font-mono-num text-slate-300 truncate">
                          {faction.name} ·{' '}
                          {isCaptured
                            ? `Reserve ${reserveCount}/${reqTroops} Troops`
                            : `Garrison ${garCount}/${reqTroops} Troops`}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setFocusedWorldTownId(hub.id);
                          setActiveTab('map');
                        }}
                        className="px-2 py-1 rounded-lg bg-[#1A2234] hover:bg-[#243049] border border-slate-600 text-sky-200 text-[10px] font-bold flex items-center gap-1 whitespace-nowrap"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>Map</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDefendOrRecaptureTown(hub.id)}
                        className="pixel-btn px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 border border-[#0B0E14] text-white text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                      >
                        <Swords className="w-3 h-3" />
                        <span>{isCaptured ? 'Attack' : 'Defend'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}

        {activeTab === 'character' && (
          <div className="max-w-2xl w-full mx-auto flex-1 min-h-0 flex flex-col">
            <CharacterStage
              state={state}
              stats={stats}
              onSelectSlot={(slot) => {
                sound.playClick();
                setEquipmentInitialSubTab('gear');
                setSelectedSlot(slot);
              }}
              onOpenSkill={() => {
                sound.playClick();
                setDrawer('skill');
              }}
              onOpenClass={() => {
                sound.playClick();
                setDrawer('class');
              }}
              onOpenFamiliar={() => {
                sound.playClick();
                setDrawer('familiar');
              }}
              onOpenRelics={() => {
                sound.playClick();
                setDrawer('relics');
              }}
              onOpenOutfit={() => {
                sound.playClick();
                setDrawer('outfit');
              }}
              onOpenStatsDetail={() => {
                sound.playClick();
                setDrawer('stats');
              }}
              onOpenPowerBreakdown={() => {
                sound.playClick();
                setDrawer('power');
              }}
              onOpenProfile={() => {
                sound.playClick();
                setShowProfile(true);
              }}
              onOpenRank={() => {
                sound.playClick();
                setDrawer('rank');
              }}
              onAutoEquip={handleAutoEquip}
              onQuickUpgradeGear={handleQuickUpgradeGear}
              onSavePreset={handleSavePreset}
              onLoadPreset={handleLoadPreset}
              onToggleSound={() => setState((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
              onToggleMusic={() => setState((p) => ({ ...p, musicEnabled: p.musicEnabled === false }))}
              onOpenChronicle={() => {
                sound.playClick();
                setChronicleOpen(true);
              }}
              onOpenInventory={() => {
                sound.playClick();
                setInventoryInitialTab('resources');
                setInventoryOpen(true);
              }}
              onOpenSettings={() => {
                sound.playClick();
                setSettingsOpen(true);
              }}
              onOpenFieldGuide={() => {
                sound.playClick();
                setFieldGuideOpen(true);
              }}
              canUpgradeAnySkill={canUpgradeAnySkill}
              canUpgradeFamiliar={canUpgradeFamiliar}
            />
          </div>
        )}

        <div className="lg:hidden">
          <BottomDock
            activeTab={activeTab}
            onSelectTab={selectTab}
            heroClass={state.heroClass}
            heroGender={state.heroGender}
            outfitId={state.outfitId}
            equipped={state.equipped}
            hasSanctuaryAlert={hasSanctuaryAlert}
            hasQuestAlert={hasQuestAlert}
            hasWorldAlert={hasWorldAlert}
            prologueCleared={prologueCleared}
          />
        </div>

        <div className={activeTab === 'character' ? 'hidden' : 'flex-1 min-h-0 flex flex-col overflow-hidden'}>
          <div className={isMapViewVisible ? 'flex-1 min-h-0 flex flex-col relative' : 'hidden'}>
            {isMapViewVisible && (
              <div className="absolute bottom-3 right-3 z-30 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setOutpostDrawerOpen((v) => !v);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#10141C]/95 border border-amber-400/70 text-[10px] font-pixel font-bold text-amber-200 hover:bg-amber-500/20 shadow-lg"
                >
                  {outpostDrawerOpen ? 'Hide Outposts' : 'Outposts'}
                </button>
                {state.activeFactionWar && (
                  <button
                    type="button"
                    onClick={handleOpenActiveFactionWar}
                    className="px-2.5 py-1.5 rounded-lg border text-[10px] font-pixel font-bold shadow-lg bg-rose-900/95 border-rose-400 text-rose-100 animate-pulse"
                  >
                    {`WAR W${state.activeFactionWar.currentWave}/5`}
                  </button>
                )}
              </div>
            )}
            {isMapViewVisible && outpostDrawerOpen && (
              <div className="absolute right-3 bottom-12 z-30 w-[min(92vw,380px)] max-h-[55%] overflow-y-auto shadow-2xl rounded-xl">
                <Phase4WorldActivitiesPanel
                  state={state}
                  onClaimEncounter={handleClaimRovingEncounter}
                  onStartDispatch={handleStartOutpostDispatch}
                  onClaimDispatch={handleClaimOutpostDispatch}
                  onDefendTownSiege={handleDefendTownSiege}
                />
              </div>
            )}
            <WorldMap3D
              gameState={state}
              currentContinentId={state.currentContinentId}
              reclaimedContinents={state.reclaimedContinents}
              activatedShrines={state.activatedShrines}
              salvagedNodes={state.salvagedNodes}
              completedContracts={state.completedContracts}
              clearedOutposts={state.clearedOutposts}
              liberatedNodes={state.liberatedNodes}
              discoveredLore={state.discoveredLore}
              smugglerUnlocked={state.smugglerUnlocked}
              heroClass={state.heroClass}
              outfitId={state.outfitId}
              equipped={state.equipped}
              combatPower={stats.combatPower}
              gold={state.gold}
              wood={state.materials.wood ?? 0}
              stone={state.materials.stone ?? 0}
              settlementLevels={state.settlementLevels ?? {}}
              focusedTownId={focusedWorldTownId}
              onClearFocusedTown={() => setFocusedWorldTownId(null)}
              isExpanded={mapExpanded}
              isPaused={isWorldMapPaused}
              onToggleExpand={() => setMapExpanded((v) => !v)}
              onTravelToContinent={handleTravelToContinent}
              onBattleContinent={handleBattleContinent}
              onEnterDungeon={handleEnterDungeon}
              onEnterDungeonDifficulty={handleEnterDungeonDifficulty}
              onOpenCathedral={() => {
                const gate = getPoiAccessGate('glass_tide_cathedral', state);
                if (!gate.unlocked) {
                  showToast(`Clear ${gate.requirementLabel} first!`);
                  return;
                }
                triggerStoryBeat('act1_cathedral_tower_open');
                setMapExpanded(false);
                setCathedralModalOpen(true);
              }}
              onOpenMines={() => {
                if (!hasTerravoraUnlocked(state)) {
                  showToast('Terravora remains sealed beyond the storm-wall.');
                  return;
                }
                const minesGate = getPoiAccessGate('terrav_mines', state);
                if (!minesGate.unlocked) {
                  showToast(`${minesGate.requirementLabel} first!`);
                  return;
                }
                triggerStoryBeat('act2_mines_tower_open');
                setMapExpanded(false);
                setMinesModalOpen(true);
              }}
              onOpenSkyPagoda={() => {
                if (!hasAetherisUnlocked(state)) {
                  showToast('Reclaim Terravora (II-25) to unlock Aetheris and the Sky Pagoda.');
                  return;
                }
                triggerStoryBeat('act3_sky_pagoda_open');
                setMapExpanded(false);
                setSkyPagodaModalOpen(true);
              }}
              onToggleWorldLevel={handleToggleWorldLevel}
              onRepairGorgeBridge={handleRepairGorgeBridge}
              onUseEarthForgeAltar={handleUseEarthForgeAltar}
              onUseAetherForgeAltar={handleUseAetherForgeAltar}
              onStartEscort={handleStartEscort}
              onUseHubMarket={handleUseHubMarket}
              onActivateShrine={handleActivateShrine}
              onSalvageWreck={handleSalvageWreck}
              onGatherPoi={handleGatherPoi}
              onInteractSmuggler={handleInteractSmuggler}
              onBuySmugglerOffer={handleBuySmugglerOffer}
              onRunContract={handleRunContract}
              onRaidOutpost={handleRaidOutpost}
              onLiberateNode={handleLiberateNode}
              onReadLore={handleReadLore}
              onDefendPrologue={handleDefendPrologue}
              onGoToStory={(stageId) => {
                sound.playClick();
                setMapExpanded(false);
                setTrialStage(null);
                setActiveTab('portal');
                const target = STAGES.find((s) => s.id === stageId);
                if (stageId <= state.highestStage) {
                  setState((p) => ({ ...p, currentStage: stageId }));
                } else {
                  const highestPlayable =
                    [...STAGES]
                      .reverse()
                      .find((s) => s.id <= state.highestStage)
                      ?.id ?? 1;
                  setState((p) => ({ ...p, currentStage: highestPlayable }));
                  showToast(
                    `Advance Story to ${target?.chapterTitle ?? `Stage ${stageId}`} to unlock!`
                  );
                }
              }}
              onUpgradeSettlement={handleUpgradeSettlement}
              onDistributeTroop={handleDistributeTroop}
              onBulkDistribute={handleBulkDistribute}
              onDefendOrRecaptureTown={handleDefendOrRecaptureTown}
              onToggleAutoGarrison={handleToggleAutoGarrison}
              onSweepCampWithTroops={handleSweepCampWithTroops}
              onActivateVanguardSiege={handleActivateVanguardSiege}
              trackedMercenaryId={trackedMercenaryId}
              onClearTrackedMercenary={() => setTrackedMercenaryId(null)}
              onHuntMercenary={handleHuntMercenary}
              onBribeMercenary={handleBribeMercenary}
              onDiscoverMercenary={handleDiscoverMercenary}
              onOpenMercenaries={() => {
                sound.playClick();
                setMapExpanded(false);
                setActiveTab('mercenaries');
              }}
              onOpenOrder={() => {
                sound.playClick();
                setMapExpanded(false);
                setActiveTab('order');
              }}
              onChallengeAbyssalAscent={handleChallengeAbyssalAscent}
              onOpenCoopLaunch={(intent) => {
                if (!hasTerravoraUnlocked(state)) {
                  showToast('Unlock Terravora (Act II) to launch Co-op parties!');
                  return;
                }
                sound.playClick();
                setMapExpanded(false);
                setCoopLaunchIntent(intent);
                selectTab('coop');
              }}
              onOpenAct2SneakPeek={() => setSneakPeekOpen(true)}
              onPreviewRegionChange={setMapPreviewRegion}
              onRecruitCorpsTroop={handleRecruitCorpsTroop}
              onPromoteCorps={handlePromoteCorps}
              onDeployCorps={handleDeployCorps}
              onCollectCorpsSpoils={handleCollectCorpsSpoils}
              onAutoDeployCorps={handleAutoDeployCorps}
              onOpenOutposts={() => {
                selectTab('map');
                setOutpostDrawerOpen(true);
              }}
            />
          </div>

          {(activeTab === 'tome' ||
            activeTab === 'mercenaries' ||
            activeTab === 'order' ||
            activeTab === 'codex') && (
            <div className="flex items-center gap-2 flex-wrap mb-2 shrink-0">
              <button
                type="button"
                onClick={() => selectTab('tome')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold font-pixel whitespace-nowrap ${
                  activeTab === 'tome'
                    ? 'bg-[#B9D86A] text-[#0B0E14]'
                    : 'bg-[#1B202C] border border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                Quests
              </button>
              <button
                type="button"
                onClick={() => selectTab('mercenaries')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold font-pixel whitespace-nowrap inline-flex items-center gap-1.5 ${
                  !prologueCleared
                    ? 'bg-[#151923] border border-slate-800 text-slate-500 opacity-60'
                    : activeTab === 'mercenaries'
                    ? 'bg-amber-400 text-[#0B0E14]'
                    : 'bg-[#1B202C] border border-slate-700 text-amber-200 hover:text-white'
                }`}
              >
                {!prologueCleared && <Lock className="w-3 h-3" />}
                <span>Mercenaries</span>
              </button>
              <button
                type="button"
                onClick={() => selectTab('order')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold font-pixel whitespace-nowrap inline-flex items-center gap-1.5 ${
                  !prologueCleared
                    ? 'bg-[#151923] border border-slate-800 text-slate-500 opacity-60'
                    : activeTab === 'order'
                    ? 'bg-fuchsia-400 text-[#0B0E14]'
                    : 'bg-[#1B202C] border border-slate-700 text-fuchsia-200 hover:text-white'
                }`}
              >
                {!prologueCleared && <Lock className="w-3 h-3" />}
                <span>Order</span>
              </button>
              <button
                type="button"
                onClick={() => selectTab('codex')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold font-pixel whitespace-nowrap ${
                  activeTab === 'codex'
                    ? 'bg-[#B9D86A] text-[#0B0E14]'
                    : 'bg-[#1B202C] border border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                Codex
              </button>
            </div>
          )}

          {activeTab === 'tome' && (
            <QuestsView
              state={state}
              onClaimQuest={handleClaimQuest}
              onClaimDailyBounty={handleClaimDailyBounty}
              onClaimAllDaily={handleClaimAllDaily}
              claimableDailyCount={claimableDailyCount}
              onTestResetDaily={handleTestResetDaily}
              onSetDailyTestTimer={handleSetDailyTestTimer}
              onClaimDailyBonusChest={handleClaimDailyBonusChest}
            />
          )}

          {activeTab === 'mercenaries' && (
            <MercenariesView
              state={state}
              stats={stats}
              onHuntMercenary={handleHuntMercenary}
              onBribeMercenary={handleBribeMercenary}
              onTrackOnMap={handleTrackMercenaryOnMap}
              onPayOffBounty={handlePayOffBounty}
              onProvokeBounty={handleProvokeBounty}
            />
          )}

          {activeTab === 'order' && (
            <OrderView
              state={state}
              onHuntOrderNode={handleHuntOrderNode}
              onShowOnMap={(node) => {
                sound.playClick();
                setFocusedWorldTownId(node.mapTargetId ?? 'water');
                setActiveTab('map');
              }}
            />
          )}

          {activeTab === 'settlement' && (
            <SettlementView
              state={state}
              stats={stats}
              onCollectIdle={handleCollectIdle}
              onRestCampfire={handleRestCampfire}
              onUpgradeSettlement={handleUpgradeSettlement}
              onPray={handlePray}
              onFreeDailyPrayer={handleFreeDailyPrayer}
              onSpecialPray={handleSpecialPray}
              onSetSpecialPrayerTarget={handleSetSpecialPrayerTarget}
              onSetPrayerFocus={handleSetPrayerFocus}
              onExchangeSeal={handleExchangeSeal}
              onExchangeSpecialSeal={handleExchangeSpecialSeal}
              onUnlockSkillWithShards={handleUnlockSkillWithShards}
              onUpgradeSkill={handleUpgradeSkill}
              onQuickUpgradeSkills={handleQuickUpgradeSkills}
              onAutoEquipSkills={handleAutoEquipSkills}
              onAscendSkill={handleAscendSkill}
              onSmeltRefinedOre={handleSmeltRefinedOre}
              onBuyOre={handleBuyOre}
              onQuickUpgradeGear={handleQuickUpgradeGear}
              onEquipItem={handleEquipItem}
              onSellItem={handleSellItem}
              onSalvageItem={handleSalvageItem}
              onAutoEquip={handleAutoEquip}
              onSellAllLower={handleSellAllLower}
              onSalvageAllLower={handleSalvageAllLower}
              onToggleGearLock={handleToggleGearLock}
              onUpdateBagRules={handleUpdateBagRules}
              onTrainTroops={handleTrainTroops}
              onQuickTrainTroops={handleQuickTrainTroops}
              onQuickFinishTraining={handleQuickFinishTraining}
              onQuickTrainSquad={handleQuickTrainSquad}
              onDistributeTroop={handleDistributeTroop}
              onBulkDistribute={handleBulkDistribute}
              onDefendOrRecaptureTown={handleDefendOrRecaptureTown}
              onBrewCauldron={handleBrewCauldron}
              onToggleAutoGarrison={handleToggleAutoGarrison}
              onPromoteTroop={handlePromoteTroop}
              onStartDispatch={handleStartDispatch}
              onClaimDispatch={handleClaimDispatch}
              onAssignPatrol={handleAssignPatrol}
              onClaimPatrol={handleClaimPatrol}
              onRecallPatrol={handleRecallPatrol}
              onUpgradeRegiment={handleUpgradeRegiment}
              onPromoteRegiment={handlePromoteRegiment}
              onSetRegimentRole={handleSetRegimentRole}
              onLaunchRegimentExpedition={handleLaunchRegimentExpedition}
              onClaimRegimentExpedition={handleClaimRegimentExpedition}
              onAutoAssignRegiments={handleAutoAssignRegiments}
              onClaimAllRegimentSpoils={handleClaimAllRegimentSpoils}
              onToggleAutoRecruit={handleToggleAutoRecruit}
              onRecruitCorpsTroop={handleRecruitCorpsTroop}
              onPromoteCorps={handlePromoteCorps}
              onDeployCorps={handleDeployCorps}
              onCollectCorpsSpoils={handleCollectCorpsSpoils}
              onAutoDeployCorps={handleAutoDeployCorps}
              onOpenOutposts={() => {
                selectTab('map');
                setOutpostDrawerOpen(true);
              }}
              onSelectFamiliar={handleSelectFamiliar}
              onHatchFamiliar={handleHatchFamiliar}
              onTrainFamiliar={handleTrainFamiliar}
              onQuickTrainFamiliar={handleQuickTrainFamiliar}
              onUpgradeFamiliarSkill={handleUpgradeFamiliarSkill}
              onPullFamiliarEgg={handlePullFamiliarEgg}
              onPetFamiliar={handlePetFamiliar}
              onOpenFortuneChest={handleOpenFortuneChest}
              onPullLimitedBanner={handlePullLimitedBanner}
              onRollHeroTrait={handleRollHeroTrait}
              onRollFamiliarTrait={handleRollFamiliarTrait}
              onPullRelics={handlePullRelics}
              onCraftRelicWithDust={handleCraftRelicWithDust}
              onAssembleRelicWithShards={handleAssembleRelicWithShards}
              onAscendRelicStar={handleAscendRelicStar}
              onEquipRelicSlot={handleEquipRelicSlot}
              onUpgradeRelicSlot={handleUpgradeRelicSlot}
              onOpenPowerBreakdown={() => {
                sound.playClick();
                setDrawer('power');
              }}
              onOpenAct1Guide={() => {
                sound.playClick();
                setAct1GuideOpen(true);
              }}
              onOpenWorldTown={(townId) => {
                if (!prologueCleared) {
                  showToast('Break the Siege of Valenport to open the World Map!');
                  return;
                }
                sound.playClick();
                setFocusedWorldTownId(townId);
                setActiveTab('map');
              }}
              onOpenFamiliar={() => {
                sound.playClick();
                setDrawer('familiar');
              }}
              onNavigate={selectTab}
            />
          )}

          {activeTab === 'sanctuary' && (
            <SanctuaryView
              state={state}
              initialTab={sanctuaryInitialTab}
              onBackToSettlement={() => setActiveTab('settlement')}
              onCollectIdle={handleCollectIdle}
              onRestCampfire={handleRestCampfire}
              onPray={handlePray}
              onFreeDailyPrayer={handleFreeDailyPrayer}
              onSpecialPray={handleSpecialPray}
              onSetSpecialPrayerTarget={handleSetSpecialPrayerTarget}
              onSetPrayerFocus={handleSetPrayerFocus}
              onExchangeSeal={handleExchangeSeal}
              onExchangeSpecialSeal={handleExchangeSpecialSeal}
              onUnlockSkillWithShards={handleUnlockSkillWithShards}
              onUpgradeSkill={handleUpgradeSkill}
              onQuickUpgradeSkills={handleQuickUpgradeSkills}
              onAutoEquipSkills={handleAutoEquipSkills}
              onAscendSkill={handleAscendSkill}
              onSmeltRefinedOre={handleSmeltRefinedOre}
              onBuyOre={handleBuyOre}
              onSelectFamiliar={handleSelectFamiliar}
              onHatchFamiliar={handleHatchFamiliar}
              onTrainFamiliar={handleTrainFamiliar}
              onQuickTrainFamiliar={handleQuickTrainFamiliar}
              onUpgradeFamiliarSkill={handleUpgradeFamiliarSkill}
              onPullFamiliarEgg={handlePullFamiliarEgg}
              onPetFamiliar={handlePetFamiliar}
              onOpenFortuneChest={handleOpenFortuneChest}
              onPullLimitedBanner={handlePullLimitedBanner}
              onRollHeroTrait={handleRollHeroTrait}
              onRollFamiliarTrait={handleRollFamiliarTrait}
              onPullRelics={handlePullRelics}
              onCraftRelicWithDust={handleCraftRelicWithDust}
              onAssembleRelicWithShards={handleAssembleRelicWithShards}
              onAscendRelicStar={handleAscendRelicStar}
              onEquipRelicSlot={handleEquipRelicSlot}
              onUpgradeRelicSlot={handleUpgradeRelicSlot}
            />
          )}

          {activeTab === 'reputation' && (
            <ReputationView
              state={state}
              onClaimRepMilestone={handleClaimRepMilestone}
            />
          )}

          {activeTab === 'auction' && (
            <AuctionView
              state={state}
              sellerId={state.auctionSellerId ?? 'sxs_local_hero'}
              equipped={state.equipped}
              materials={state.materials}
              onListGearSuccess={(itemUid) => {
                sound.playCoin();
                setState((prev) => ({
                  ...prev,
                  inventory: prev.inventory.filter((g) => g.uid !== itemUid),
                }));
              }}
              onBuyGearSuccess={(item, crystalsSpent) => {
                sound.playChestFanfare();
                setState((prev) => ({
                  ...prev,
                  starShards: Math.max(0, prev.starShards - crystalsSpent),
                  inventory: [item, ...prev.inventory.filter((g) => g.uid !== item.uid)].slice(0, 40),
                  codexGear: Array.from(
                    new Set([...(prev.codexGear ?? []), ...resolveGearCodexTokens(item)])
                  ),
                }));
                showToast(
                  `Purchased ${item.name} for ${crystalsSpent.toLocaleString()} Crystals!`
                );
              }}
              onCancelListingSuccess={(item) => {
                sound.playClick();
                setState((prev) => ({
                  ...prev,
                  inventory: [item, ...prev.inventory.filter((g) => g.uid !== item.uid)].slice(0, 40),
                }));
                showToast(`Cancelled listing: ${item.name} returned to Inventory.`);
              }}
              onClaimProceedsSuccess={(crystalsGained) => {
                sound.playCoin();
                setState((prev) => ({
                  ...prev,
                  starShards: prev.starShards + crystalsGained,
                }));
                showToast(`Claimed +${crystalsGained.toLocaleString()} Crystals from Auction sales!`);
              }}
              onShowToast={showToast}
              onOpenWeaponGems={openWeaponGemsModal}
              onSelectAscension={(id) => handleSelectAscension(id)}
              onClaimAct1Readiness={handleClaimAct1Readiness}
            />
          )}

          {activeTab === 'arena' && (
            <TrialsView
              state={state}
              stats={stats}
              highestStage={state.highestStage}
              section={trialsSection}
              onSectionChange={setTrialsSection}
              materialTab={trialsMaterialTab}
              onMaterialTabChange={setTrialsMaterialTab}
              onChallengeBoss={handleChallengeBoss}
              onEnterDungeonDifficulty={(dId, diff) => launchNodeDungeon(dId, diff, 'arena')}
              onSweepMaterialDungeon={handleSweepMaterialDungeon}
              onGatherMaterial={handleGatherMaterial}
              onRefillGatherTool={handleRefillGatherTool}
              onOpenCathedral={() => {
                triggerStoryBeat('act1_cathedral_tower_open');
                setCathedralModalOpen(true);
              }}
              onOpenMines={() => {
                if (!hasTerravoraUnlocked(state)) {
                  showToast('Terravora remains sealed beyond the storm-wall.');
                  return;
                }
                const minesGate = getPoiAccessGate('terrav_mines', state);
                if (!minesGate.unlocked) {
                  showToast(`${minesGate.requirementLabel} first!`);
                  return;
                }
                triggerStoryBeat('act2_mines_tower_open');
                setMinesModalOpen(true);
              }}
              onOpenSkyPagoda={() => {
                triggerStoryBeat('act3_sky_pagoda_open');
                setSkyPagodaModalOpen(true);
              }}
              onCraftFrostspireLegendary={handleCraftFrostspireLegendary}
              onOpenWorldMap={() => {
                setState((prev) => ({ ...prev, currentContinentId: 'water' }));
                setActiveTab('map');
              }}
              onOpenTerravoraMap={() => {
                if (!hasTerravoraUnlocked(state)) {
                  showToast('Terravora remains sealed beyond the storm-wall.');
                  return;
                }
                setState((prev) => ({ ...prev, currentContinentId: 'earth' }));
                setActiveTab('map');
              }}
              onOpenAetherisMap={() => {
                if (!hasAetherisUnlocked(state)) {
                  showToast('Reclaim Terravora (II-25) to unseal Aetheris.');
                  return;
                }
                setState((prev) => ({ ...prev, currentContinentId: 'air' }));
                setActiveTab('map');
              }}
              onChallengeHarbinger={() => handleBattleContinent(CONTINENTS[0])}
              onChallengeTerravoraHarbinger={() => {
                if (!hasTerravoraUnlocked(state)) {
                  showToast('Terravora remains sealed beyond the storm-wall.');
                  return;
                }
                handleBattleContinent(CONTINENTS[1]);
              }}
              onChallengeAetherisHarbinger={() => {
                if (!hasAetherisUnlocked(state)) {
                  showToast('Reclaim Terravora (II-25) to unseal Aetheris.');
                  return;
                }
                const airContinent = CONTINENTS.find((c) => c.id === 'air');
                if (airContinent) {
                  handleBattleContinent(airContinent);
                }
              }}
              onChallengeAbyssalAscent={handleChallengeAbyssalAscent}
              onOpenAct2SneakPeek={() => setSneakPeekOpen(true)}
              onOpenCoopLaunch={(intent) => {
                if (!hasTerravoraUnlocked(state)) {
                  showToast('Unlock Terravora (Act II) to launch Co-op parties!');
                  return;
                }
                sound.playClick();
                setCoopLaunchIntent(intent);
                selectTab('coop');
              }}
              onForgeSetGearFromShards={handleForgeSetGearFromShards}
              onOpenInventoryForge={() => {
                sound.playClick();
                setInventoryInitialTab('forge');
                setInventoryOpen(true);
              }}
            />
          )}

          {activeTab === 'codex' && (
            <CodexView
              state={state}
              onNavigateToEnemySource={handleNavigateToEnemySource}
              onClaimCodexMilestone={handleClaimCodexMilestone}
            />
          )}

          {activeTab === 'coop' &&
            (hasTerravoraUnlocked(state) ? (
              <ErrorBoundary fallbackTitle="Co-op Raid Error">
                <CoopRaidView
                  state={state}
                  stats={stats}
                  claimedClearIds={claimedCoopClears}
                  launchIntent={coopLaunchIntent}
                  onClearLaunchIntent={() => setCoopLaunchIntent(null)}
                  onClaimRewards={handleClaimCoopRewards}
                  onShowToast={showToast}
                  onBackToDirectory={() => {
                    setCoopLaunchIntent(null);
                    setActiveTab('arena');
                  }}
                  onBattleStateChange={handleCoopBattleStateChange}
                />
              </ErrorBoundary>
            ) : (
              <div className="flex-1 flex items-center justify-center p-4">
                <div className="max-w-md w-full rounded-2xl bg-[#131722] border-2 border-slate-700 p-5 text-center space-y-3">
                  <Lock className="w-8 h-8 text-amber-300 mx-auto" />
                  <h2 className="text-base font-extrabold font-pixel text-white">
                    Co-op Battles Locked
                  </h2>
                  <p className="text-xs text-slate-300">
                    Unlock Terravora (Act II) to launch and join multiplayer Co-op expeditions.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('arena')}
                    className="px-4 py-2 rounded-xl bg-[#B9D86A] text-[#0B0E14] text-xs font-extrabold font-pixel"
                  >
                    Back to Directory
                  </button>
                </div>
              </div>
            ))}

          {activeTab === 'portal' && activeDungeonRun ? (
            <DungeonRunView
              key={activeDungeonRun.runKey}
              state={state}
              stats={stats}
              dungeonId={activeDungeonRun.dungeonId}
              difficulty={activeDungeonRun.difficulty}
              onToggleAuto={() => setState((p) => ({ ...p, autoBattle: !p.autoBattle }))}
              onToggleAutoAdvance={() =>
                setState((p) => ({ ...p, autoAdvance: !(p.autoAdvance ?? true) }))
              }
              onSetBattleSpeed={(battleSpeed) => setState((p) => ({ ...p, battleSpeed }))}
              onKillCount={handleKillCount}
              onHighRiskGearDrop={handleHighRiskDungeonGear}
              onHighRiskSetShardDrop={handleHighRiskDungeonSetShards}
              onCollectRewards={handleCollectDungeonRewards}
              onRestartRun={(diff) =>
                setActiveDungeonRun({
                  dungeonId: activeDungeonRun.dungeonId,
                  difficulty: diff,
                  runKey: Date.now(),
                })
              }
              onExitDungeon={() => exitToReturnScreen(false, false)}
              onCombatStateChange={handleDungeonCombatStateChange}
            />
          ) : activeTab === 'portal' ? (
            (() => {
              const isRepeatableTrial = Boolean(
                trialStage &&
                  !trialStage.cathedralFloor &&
                  !trialStage.minesSubFloor &&
                  !trialStage.skyPagodaTier &&
                  !trialStage.isContinentBoss &&
                  !trialStage.contractId &&
                  !trialStage.outpostId &&
                  !trialStage.liberateNodeId &&
                  !trialStage.threatTownId &&
                  !trialStage.mercenaryId &&
                  !trialStage.orderNodeId
              );
              let nextTrialTarget: ActiveEncounter | null = null;
              let nextTrialLabel = 'Next';
              if (trialStage) {
                if (
                  trialStage.cathedralFloor &&
                  trialStage.cathedralFloor < CATHEDRAL_TOTAL_FLOORS
                ) {
                  const nextF = trialStage.cathedralFloor + 1;
                  nextTrialTarget = {
                    ...createCathedralStageDef(nextF),
                    continentId: 'water',
                  };
                  nextTrialLabel = `Floor ${nextF}`;
                } else if (
                  trialStage.minesSubFloor &&
                  trialStage.minesSubFloor < MINES_TOTAL_SUBFLOORS
                ) {
                  const nextSub = trialStage.minesSubFloor + 1;
                  nextTrialTarget = createMinesStageDef(nextSub);
                  nextTrialLabel = `Sub-${nextSub}`;
                } else if (
                  trialStage.skyPagodaTier &&
                  trialStage.skyPagodaTier < SKY_PAGODA_TOTAL_TIERS
                ) {
                  const nextTier = trialStage.skyPagodaTier + 1;
                  nextTrialTarget = buildSkyPagodaStageDef(nextTier);
                  nextTrialLabel = `Tier ${nextTier}`;
                } else {
                  const woodIdx = WOOD_DUNGEON_STAGES.findIndex((s) => s.id === trialStage.id);
                  const stoneIdx = STONE_DUNGEON_STAGES.findIndex((s) => s.id === trialStage.id);
                  const bossIdx = PELAGOS_BOSS_TRIAL_STAGES.findIndex((s) => s.id === trialStage.id);
                  const terraBossIdx = TERRAVORA_BOSS_TRIAL_STAGES.findIndex((s) => s.id === trialStage.id);
                  if (woodIdx >= 0 && woodIdx + 1 < WOOD_DUNGEON_STAGES.length) {
                    const nxt = WOOD_DUNGEON_STAGES[woodIdx + 1];
                    nextTrialTarget = nxt;
                    nextTrialLabel = nxt.code;
                  } else if (stoneIdx >= 0 && stoneIdx + 1 < STONE_DUNGEON_STAGES.length) {
                    const nxt = STONE_DUNGEON_STAGES[stoneIdx + 1];
                    nextTrialTarget = nxt;
                    nextTrialLabel = nxt.code;
                  } else if (bossIdx >= 0 && bossIdx + 1 < PELAGOS_BOSS_TRIAL_STAGES.length) {
                    const nxt = PELAGOS_BOSS_TRIAL_STAGES[bossIdx + 1];
                    nextTrialTarget = nxt;
                    nextTrialLabel = nxt.code;
                  } else if (
                    terraBossIdx >= 0 &&
                    terraBossIdx + 1 < TERRAVORA_BOSS_TRIAL_STAGES.length
                  ) {
                    const nxt = TERRAVORA_BOSS_TRIAL_STAGES[terraBossIdx + 1];
                    if (hasTerravoraUnlocked(state)) {
                      nextTrialTarget = nxt;
                      nextTrialLabel = nxt.code;
                    }
                  }
                }
              }

              return (
                <BattleArena
                  state={state}
                  stats={stats}
                  trialStage={trialStage}
                  onOpenDirectory={() => selectTab('arena')}
                  onOpenTown={() => selectTab('settlement')}
                  onOpenFieldGuide={() => setFieldGuideOpen(true)}
                  tutorialResetSignal={tutorialResetSignal}
                  onExitTrial={() =>
                    exitToReturnScreen(
                      Boolean(trialStage?.cathedralFloor),
                      Boolean(trialStage?.minesSubFloor)
                    )
                  }
                  onSavePreset={handleSavePreset}
                  onLoadPreset={handleLoadPreset}
                  onRepeatTrial={
                    isRepeatableTrial
                      ? () => {
                          sound.playClick();
                          setTrialStage((prev) => (prev ? { ...prev } : null));
                        }
                      : undefined
                  }
                  hasNextTrial={Boolean(nextTrialTarget)}
                  nextTrialLabel={nextTrialLabel}
                  onNextTrial={
                    nextTrialTarget
                      ? () => {
                          sound.playClick();
                          setTrialStage(nextTrialTarget);
                        }
                      : undefined
                  }
                  onToggleAuto={() => setState((p) => ({ ...p, autoBattle: !p.autoBattle }))}
                  onToggleAutoAdvance={() =>
                    setState((p) => ({ ...p, autoAdvance: !(p.autoAdvance ?? true) }))
                  }
                  onSetBattleSpeed={(battleSpeed) => setState((p) => ({ ...p, battleSpeed }))}
                  onSelectStage={(stageId) => {
                    setReturnDestination(null);
                    setTrialStage(null);
                    setState((p) => {
                      const maxSelectable = hasTerravoraUnlocked(p)
                        ? Math.min(STAGES.length, p.highestStage)
                        : Math.min(56, p.highestStage);
                      return {
                        ...p,
                        currentStage: Math.max(1, Math.min(maxSelectable, stageId)),
                      };
                    });
                  }}
                  onVictoryRewards={handleVictoryRewards}
                  onBattleDefeat={handleBattleDefeat}
                  onKillCount={handleKillCount}
                />
              );
            })()
          ) : null}
        </div>
      </main>

      {/* Consolidated Visual Loot Banner */}
      {lootBanner && (
        <div
          onClick={() => setLootBanner(null)}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[65] max-w-[92vw] px-3.5 py-2 rounded-xl bg-[#0E131D]/95 border-2 border-[#B9D86A] shadow-2xl cursor-pointer flex flex-col items-center gap-1 text-center"
        >
          <div className="text-[11px] font-extrabold font-pixel text-[#B9D86A]">
            {lootBanner.title}
          </div>
          {lootBanner.items.length > 0 && (
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {lootBanner.items.map((it, idx) => (
                <span
                  key={`${it.kind}_${idx}`}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#161D2C] border border-slate-700/80 text-[10px] font-mono-num font-bold text-slate-100"
                >
                  <ResourceSprite kind={it.kind} size={13} interactive={false} />
                  <span>{it.label}</span>
                </span>
              ))}
            </div>
          )}
          {lootBanner.note && (
            <div className="text-[10px] font-bold text-amber-200">{lootBanner.note}</div>
          )}
        </div>
      )}

      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#10141C] text-[#B9D86A] text-xs font-bold font-pixel shadow-xl border-2 border-[#B9D86A] pointer-events-none">
          {toast}
        </div>
      )}

      {/* Non-Blocking Global Resource Explanation Flash Popup */}
      {resourcePopup && (() => {
        const meta = RESOURCE_META[resourcePopup.kind];
        const info = RESOURCE_EXPLANATIONS[resourcePopup.kind];
        const owned = getResourceAmount(state, resourcePopup.kind);
        return (
          <div
            onClick={() => setResourcePopup(null)}
            className="fixed top-14 left-1/2 -translate-x-1/2 z-[70] w-[min(92vw,340px)] rounded-xl bg-[#0D121C]/95 border border-sky-400/70 shadow-2xl p-2.5 text-white cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <ResourceLogo kind={resourcePopup.kind} size={32} interactive={false} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-extrabold font-pixel truncate ${meta.accentClass}`}>
                    {meta.label}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-mono-num font-bold text-slate-200 bg-[#182032] px-1.5 py-0.5 rounded border border-slate-700">
                      Owned: {formatCompact(owned)}
                    </span>
                    <X className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </div>
                <div className="mt-1 flex flex-col gap-0.5 text-[10px] leading-tight">
                  <div className="text-sky-200 truncate">
                    <span className="font-bold text-slate-400">Source:</span> {info.source}
                  </div>
                  <div className="text-amber-100 truncate">
                    <span className="font-bold text-slate-400">Use:</span> {info.use}
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-2 pt-1.5 border-t border-slate-800/90 flex items-center justify-between gap-2">
              <span className="text-[9px] text-slate-400">Tap popup to dismiss</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleJumpFromResourcePopup(info.jumpTarget);
                }}
                className="px-2 py-1 rounded-lg bg-[#B9D86A] hover:brightness-105 text-[#0B0E14] text-[10px] font-extrabold inline-flex items-center gap-1 shrink-0"
              >
                <span>Farm / Source: {info.jumpLabel}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        );
      })()}

      {selectedSlot && (
        <EquipmentModal
          key={`${selectedSlot}_${equipmentInitialSubTab}`}
          slot={selectedSlot}
          state={state}
          initialSubTab={equipmentInitialSubTab}
          onClose={() => setSelectedSlot(null)}
          onEnhance={handleEnhanceSlot}
          onQuickUpgradeGear={handleQuickUpgradeGear}
          onUnequip={handleUnequipSlot}
          onEquip={handleEquipItem}
          onAutoEquip={handleAutoEquip}
          onSell={handleSellItem}
          onSalvage={handleSalvageItem}
          onRerollSubstats={handleRerollSubstats}
          onAutoRerollSubstats={handleAutoRerollSubstats}
          onToggleGearLock={handleToggleGearLock}
          onUpdateBagRules={handleUpdateBagRules}
          onSocketWeaponGem={handleSocketWeaponGem}
          onEnhanceWeaponGem={handleEnhanceWeaponGem}
          onOpenCodex={() => {
            sound.playClick();
            setSelectedSlot(null);
            setActiveTab('codex');
          }}
        />
      )}

      {drawer === 'class' && (
        <ClassModal
          state={state}
          onClose={() => setDrawer('none')}
          onSwitchClass={handleSwitchClass}
          onSelectAscension={handleSelectAscension}
        />
      )}

      {drawer === 'skill' && (
        <SkillModal
          state={state}
          onClose={() => setDrawer('none')}
          onUpgradeSkill={handleUpgradeSkill}
          onQuickUpgradeSkills={() => handleQuickUpgradeSkills(state.heroClass)}
          onAutoEquipSkills={handleAutoEquipSkills}
          onAscendSkill={handleAscendSkill}
          onUnlockSkillWithShards={handleUnlockSkillWithShards}
          onToggleEquipSkill={handleToggleEquipSkill}
          onEquipUltimate={handleEquipUltimate}
          onSavePreset={handleSavePreset}
          onLoadPreset={handleLoadPreset}
        />
      )}

      {drawer === 'familiar' && (
        <div className="contents">
          <div className="hidden lg:block fixed bottom-3 left-3 z-[75] w-[min(360px,calc(100vw-24px))] shadow-2xl">
            <FamiliarEvolutionAndBondCard
              state={state}
              activeName={FAMILIARS.find((f) => f.id === state.activeFamiliarId)?.name ?? 'Companion'}
              activeElement={FAMILIARS.find((f) => f.id === state.activeFamiliarId)?.element ?? 'Astral'}
              activeLevel={state.activeFamiliarId ? (state.ownedFamiliars[state.activeFamiliarId] ?? 1) : 1}
            />
          </div>
          <div className="lg:hidden fixed top-2 left-1/2 -translate-x-1/2 z-[75] w-[min(94vw,390px)] shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileCompanionCardOpen((v) => !v)}
              className="w-full px-3 py-2 rounded-xl bg-[#0F1420]/95 border border-emerald-400/70 text-[11px] font-bold text-emerald-200 flex items-center justify-between shadow-lg"
            >
              <span>Familiar Bond &amp; Evolution</span>
              <span>{mobileCompanionCardOpen ? 'Hide ▴' : 'Show ▾'}</span>
            </button>
            {mobileCompanionCardOpen && (
              <div className="mt-1.5 max-h-[45dvh] overflow-y-auto rounded-xl">
                <FamiliarEvolutionAndBondCard
                  state={state}
                  activeName={FAMILIARS.find((f) => f.id === state.activeFamiliarId)?.name ?? 'Companion'}
                  activeElement={FAMILIARS.find((f) => f.id === state.activeFamiliarId)?.element ?? 'Astral'}
                  activeLevel={state.activeFamiliarId ? (state.ownedFamiliars[state.activeFamiliarId] ?? 1) : 1}
                />
              </div>
            )}
          </div>
          <FamiliarModal
            state={state}
            onClose={() => setDrawer('none')}
            onSelectFamiliar={handleSelectFamiliar}
            onHatchFamiliar={handleHatchFamiliar}
            onTrainFamiliar={handleTrainFamiliar}
            onQuickTrainFamiliar={handleQuickTrainFamiliar}
            onUpgradeFamiliarSkill={handleUpgradeFamiliarSkill}
          />
        </div>
      )}

      {drawer === 'relics' && (
        <div className="contents">
          <div className="hidden lg:block fixed bottom-3 left-3 z-[75] w-[min(360px,calc(100vw-24px))] shadow-2xl">
            <RelicWishlistBar
              epicOptions={ALL_RELICS.filter((r) => r.rarity === 'epic').map((r) => ({ id: r.id, name: r.name }))}
              legendaryOptions={ALL_RELICS.filter((r) => r.rarity === 'legendary').map((r) => ({ id: r.id, name: r.name }))}
              mythicOptions={ALL_RELICS.filter((r) => r.rarity === 'mythic').map((r) => ({ id: r.id, name: r.name }))}
              wishlist={state.relicWishlist}
              onChange={(next) => {
                sound.playClick();
                setState((p) => ({ ...p, relicWishlist: next }));
                showToast('Relic Vault Wishlist updated (2x pull weight)!');
              }}
            />
          </div>
          <div className="lg:hidden fixed top-2 left-1/2 -translate-x-1/2 z-[75] w-[min(94vw,390px)] shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileCompanionCardOpen((v) => !v)}
              className="w-full px-3 py-2 rounded-xl bg-[#0F1420]/95 border border-rose-400/70 text-[11px] font-bold text-rose-200 flex items-center justify-between shadow-lg"
            >
              <span>Relic Vault Wishlist (2x Weight)</span>
              <span>{mobileCompanionCardOpen ? 'Hide ▴' : 'Configure ▾'}</span>
            </button>
            {mobileCompanionCardOpen && (
              <div className="mt-1.5 max-h-[45dvh] overflow-y-auto rounded-xl">
                <RelicWishlistBar
                  epicOptions={ALL_RELICS.filter((r) => r.rarity === 'epic').map((r) => ({ id: r.id, name: r.name }))}
                  legendaryOptions={ALL_RELICS.filter((r) => r.rarity === 'legendary').map((r) => ({ id: r.id, name: r.name }))}
                  mythicOptions={ALL_RELICS.filter((r) => r.rarity === 'mythic').map((r) => ({ id: r.id, name: r.name }))}
                  wishlist={state.relicWishlist}
                  onChange={(next) => {
                    sound.playClick();
                    setState((p) => ({ ...p, relicWishlist: next }));
                    showToast('Relic Vault Wishlist updated (2x pull weight)!');
                  }}
                />
              </div>
            )}
          </div>
          <RelicsModal
            state={state}
            onClose={() => setDrawer('none')}
            onPullRelics={handlePullRelics}
            onCraftRelicWithDust={handleCraftRelicWithDust}
            onAssembleRelicWithShards={handleAssembleRelicWithShards}
            onAscendRelicStar={handleAscendRelicStar}
            onEquipRelicSlot={handleEquipRelicSlot}
            onUpgradeRelicSlot={handleUpgradeRelicSlot}
          />
        </div>
      )}

      {drawer === 'outfit' && (
        <OutfitModal
          state={state}
          onClose={() => setDrawer('none')}
          onSelectOutfit={(id) => {
            sound.playClick();
            setState((p) => ({ ...p, outfitId: id }));
          }}
          onSelectGender={(heroGender) => {
            sound.playClick();
            setState((p) => ({ ...p, heroGender }));
          }}
        />
      )}

      {drawer === 'stats' && (
        <div className="contents">
          <div className="hidden lg:block fixed bottom-3 left-3 z-[75] w-[min(390px,calc(100vw-24px))] max-h-[55vh] overflow-y-auto space-y-2 shadow-2xl">
            <LoadoutPresetStrip
              state={state}
              onSavePreset={handleSavePreset}
              onLoadPreset={handleLoadPreset}
            />
            <TroopFormationSelector
              formation={state.troopFormation}
              onChange={(next) => {
                sound.playClick();
                setState((p) => ({ ...p, troopFormation: next }));
                showToast('Troop Formation updated!');
              }}
            />
            <MythicSetsAndGemsPanel
              state={state}
              equipped={state.equipped}
              materials={state.materials}
              onOpenWeaponGems={openWeaponGemsModal}
            />
          </div>
          <div className="lg:hidden fixed top-2 left-1/2 -translate-x-1/2 z-[75] w-[min(94vw,390px)] shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileCompanionCardOpen((v) => !v)}
              className="w-full px-3 py-2 rounded-xl bg-[#0F1420]/95 border border-sky-400/70 text-[11px] font-bold text-sky-200 flex items-center justify-between shadow-lg"
            >
              <span>Presets · Formation · Gems</span>
              <span>{mobileCompanionCardOpen ? 'Hide ▴' : 'Open ▾'}</span>
            </button>
            {mobileCompanionCardOpen && (
              <div className="mt-1.5 max-h-[50dvh] overflow-y-auto space-y-2 rounded-xl bg-[#0B0E14]/95 p-1.5 border border-slate-700">
                <LoadoutPresetStrip
                  state={state}
                  onSavePreset={handleSavePreset}
                  onLoadPreset={handleLoadPreset}
                />
                <TroopFormationSelector
                  formation={state.troopFormation}
                  onChange={(next) => {
                    sound.playClick();
                    setState((p) => ({ ...p, troopFormation: next }));
                    showToast('Troop Formation updated!');
                  }}
                />
                <MythicSetsAndGemsPanel
                  state={state}
                  equipped={state.equipped}
                  materials={state.materials}
                  onOpenWeaponGems={openWeaponGemsModal}
                />
              </div>
            )}
          </div>
          <StatsModal stats={stats} state={state} onClose={() => setDrawer('none')} />
        </div>
      )}

      {drawer === 'power' && (
        <PowerBreakdownModal
          stats={stats}
          state={state}
          onClose={() => setDrawer('none')}
          onOpenFullStats={() => {
            sound.playClick();
            setDrawer('stats');
          }}
          onJumpSource={(catId) => {
            sound.playClick();
            if (catId === 'base') setDrawer('rank');
            else if (catId === 'gear') {
              setDrawer('none');
              setEquipmentInitialSubTab('gear');
              setSelectedSlot('weapon');
            } else if (catId === 'skills') setDrawer('skill');
            else if (catId === 'familiar') setDrawer('familiar');
            else if (catId === 'blessings') {
              setDrawer('none');
              setSanctuaryInitialTab('prayer');
              selectTab('sanctuary');
            } else if (catId === 'army') {
              setDrawer('none');
              selectTab('settlement');
            } else if (catId === 'relics') {
              setDrawer('relics');
            }
          }}
        />
      )}

      {drawer === 'rank' && (
        <RankModal
          state={state}
          onClose={() => setDrawer('none')}
          onPromoteRank={handlePromoteRank}
          onConvertOverflowExp={handleConvertOverflowExp}
          onClaimAct1OverflowExp={handleClaimAct1OverflowExp}
        />
      )}

      {showProfile && (
        <ProfileModal
          state={state}
          onClose={() => setShowProfile(false)}
          onRename={(name) => setState((p) => ({ ...p, heroName: name }))}
          onResetSave={() => {
            seenStoryBeatsRef.current.clear();
            const fresh = createInitialState();
            setStoryQueue([]);
            setAct1GuideOpen(false);
            setShowProfile(false);
            setActiveDungeonRun(null);
            setTrialStage(null);
            setActiveTab('settlement');
            setState(fresh);
            showToast('Started fresh at Lv.1');
          }}
          onManualSave={handleManualSave}
          onSaveSlot={handleSaveSlot}
          onLoadSlot={handleLoadSlot}
          onImportSave={handleImportSave}
        />
      )}
      {cathedralModalOpen && (
        <CathedralDirectoryModal
          state={state}
          heroCp={stats.combatPower}
          onClose={() => setCathedralModalOpen(false)}
          onChallengeFloor={handleEnterCathedralFloor}
          onClaimGoal={handleClaimCathedralGoal}
          onToggleAutoClimb={handleToggleCathedralAutoClimb}
        />
      )}
      {minesModalOpen && (
        <MinesDirectoryModal
          state={state}
          heroCp={stats.combatPower}
          onClose={() => setMinesModalOpen(false)}
          onChallengeSubFloor={handleEnterMinesSubFloor}
          onClaimGoal={handleClaimMinesGoal}
          onToggleAutoClimb={handleToggleMinesAutoClimb}
        />
      )}
      {skyPagodaModalOpen && (
        <SkyPagodaDirectoryModal
          state={state}
          heroCp={stats.combatPower}
          onClose={() => setSkyPagodaModalOpen(false)}
          onChallengeTier={handleEnterSkyPagodaTier}
          onClaimGoal={handleClaimSkyPagodaGoal}
          onToggleAutoClimb={handleToggleSkyPagodaAutoClimb}
        />
      )}
      {sneakPeekOpen && (
        <Act2SneakPeekModal
          onClose={() => setSneakPeekOpen(false)}
          unlockStatus={act2UnlockStatus}
        />
      )}
      {act1GuideOpen && (
        <Act1UnlockGuideModal
          isTerravora={hasTerravoraUnlocked(state)}
          isAetheris={hasAetherisUnlocked(state)}
          onClose={() => setAct1GuideOpen(false)}
          onNavigateTab={(tab) => selectTab(tab)}
          onOpenSanctuaryTab={(sTab) => {
            setSanctuaryInitialTab(sTab);
            selectTab('sanctuary');
          }}
          onOpenClass={() => {
            selectTab('portal');
            setDrawer('class');
          }}
          onOpenMines={() => {
            triggerStoryBeat('act2_mines_tower_open');
            selectTab('arena');
            setMinesModalOpen(true);
          }}
          onOpenSkyPagoda={() => {
            triggerStoryBeat('act3_sky_pagoda_open');
            selectTab('arena');
            setSkyPagodaModalOpen(true);
          }}
        />
      )}
      {chronicleOpen && (
        <ChronicleModal
          state={state}
          onReplayBeat={(beat) => {
            sound.playClick();
            setChronicleOpen(false);
            setStoryQueue((prev) => [beat, ...prev.filter((b) => b.id !== beat.id)]);
          }}
          onOpenAct1Guide={() => {
            sound.playClick();
            setChronicleOpen(false);
            setAct1GuideOpen(true);
          }}
          onClose={() => setChronicleOpen(false)}
        />
      )}
      {activeStoryBeat && (
        <StoryBeatModal
          beat={activeStoryBeat}
          heroClass={state.heroClass}
          heroGender={state.heroGender}
          heroName={state.heroName}
          outfitId={state.outfitId}
          equipped={state.equipped}
          onComplete={() => setStoryQueue((prev) => prev.slice(1))}
        />
      )}
      {offlineReport && (
        <OfflineExpeditionReportModal
          report={offlineReport}
          onClaim={handleClaimOfflineReport}
        />
      )}
      {floorBlessingChoices && (
        <FloorBlessingPickerModal
          floorLabel={floorBlessingChoices.label}
          choices={floorBlessingChoices.choices}
          onPick={(blessing) => {
            sound.playUpgrade();
            setState((prev) => ({
              ...prev,
              dungeonBlessings: [...(prev.dungeonBlessings ?? []).slice(-3), blessing.id],
            }));
            setFloorBlessingChoices(null);
            showToast(`Blessed: ${blessing.name} (${blessing.shortEffect})`);
          }}
        />
      )}
      {showFactionWarModal && state.activeFactionWar && (
        <FactionWarModal
          war={state.activeFactionWar}
          troopBreakdown={computeWarTroopBreakdown(state, state.activeFactionWar)}
          gold={state.gold}
          playerPower={stats.combatPower}
          onSelectDecision={handleSelectWarDecision}
          onStartWar={handleStartFactionWar}
          onLaunchWaveBattle={handleLaunchFactionWarBattle}
          onCallAlliesCoop={() => handleLaunchCoopFactionWar('create')}
          onJoinWarCoop={() => handleLaunchCoopFactionWar('browse')}
          onClaimRewards={handleClaimFactionWarRewards}
          onRetreatOrDismiss={handleDismissFactionWar}
          onClose={() => setShowFactionWarModal(false)}
        />
      )}
      {state.starterClassChosen === false &&
        (state.seenStoryBeats ?? []).includes('prologue_0_genesis') &&
        !activeStoryBeat && (
          <StarterClassModal onSelectClass={handleSelectStarterClass} />
        )}
      {inventoryOpen && (
        <InventoryModal
          open={inventoryOpen}
          onClose={() => setInventoryOpen(false)}
          state={state}
          initialTab={inventoryInitialTab}
          onForgeSetGearFromShards={handleForgeSetGearFromShards}
        />
      )}
      {settingsOpen && (
        <HeroSettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          soundEnabled={state.soundEnabled}
          musicEnabled={state.musicEnabled !== false}
          discoveredTrackIds={discoveredTrackIds}
          onToggleSound={() => setState((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
          onToggleMusic={() =>
            setState((p) => {
              const next = p.musicEnabled === false;
              sound.setMusicEnabled(next);
              if (next) sound.unlockAudio();
              return { ...p, musicEnabled: next };
            })
          }
          onOpenFieldGuide={() => {
            setSettingsOpen(false);
            setFieldGuideOpen(true);
          }}
          onTutorialReset={() => setTutorialResetSignal((n) => n + 1)}
        />
      )}
      {fieldGuideOpen && (
        <FieldGuideModal
          open={fieldGuideOpen}
          onClose={() => setFieldGuideOpen(false)}
        />
      )}
    </div>
    </GameActContext.Provider>
  );
}
