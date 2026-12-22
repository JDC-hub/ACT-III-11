import {
  Act2AscensionId,
  Act3AscensionId,
  ActiveMercenaryTracker,
  DungeonDifficulty,
  DungeonId,
  EquipSlot,
  GameState,
  GearItem,
  HeroClassId,
  HeroGender,
  LoadoutPreset,
  Rarity,
  TownThreatState,
  TrainingBatch,
  TroopDispatchMission,
  TroopPatrolAssignment,
} from '../types/game';
import {
  ACT2_ASCENSIONS,
  ACT3_ASCENSIONS,
  FAMILIAR_EGG_PITY_CAP,
  getMaxFamiliarLevel,
  getMaxHeroLevel,
  getMaxRankIndex,
  getMaxSkillLevel,
  getMaxSkillRarity,
  getMaxSlotLevel,
  MAX_GATHER_TOOL_USES,
  hasAetherisUnlocked,
  hasTerravoraUnlocked,
  getEffectiveDailyKey,
  RARITY_ORDER,
  SKILLS,
  SKILL_MAX_STARS,
  STAGES,
  canHeroUseSkill,
  createInitialState,
  getAct3StarterUltimate,
  getDefaultSkillsForClass,
  getSkillMinRarity,
  getTodayDayKey,
  migrateLegacyGearItem,
} from '../data/gameData';
import {
  migrateLegacyCuriosToRelics,
  normalizeRelicLoadoutState,
} from '../data/relicData';
import {
  normalizeGemToken,
} from '../data/phase2Systems';
import {
  CATHEDRAL_KEY_MAX,
  CATHEDRAL_TOTAL_FLOORS,
} from '../data/cathedralData';
import {
  MINES_TOTAL_SUBFLOORS,
} from '../data/minesData';
import {
  CONTINENTS,
} from '../data/worldMapData';
import {
  TROOP_UNIT_IDS,
  createEmptyTroops,
  deriveCorpsFromState,
  deriveRegimentsFromLegacyState,
  getRecaptureRequiredTroops,
  getTownGarrisonCap,
  normalizeTroops,
  resolveActiveTrainingQueue,
  syncLegacyTroopBucketsFromCorps,
} from '../data/troopData';
import {
  FAMILIAR_TRAIT_MAP,
  HERO_TRAIT_MAP,
} from '../data/gachaOverhaulData';

export const SAVE_KEY = 'pixel_realms_save_v3';
export const LEGACY_SAVE_KEY = 'sword_x_staff_save_v3';

export function migrateRarity(raw?: string): Rarity {
  if (raw === 'unknown') return 'immortal';
  if (raw && RARITY_ORDER.includes(raw as Rarity)) {
    return raw as Rarity;
  }
  return 'common';
}

export function migrateGear(item: GearItem | null | undefined): GearItem | null {
  return item ? migrateLegacyGearItem(item) : null;
}

export function parseSavedState(raw: string): GameState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || typeof parsed !== 'object') return null;
    const base = createInitialState();
    const rawClass = parsed.heroClass as string | undefined;

    let heroClass: HeroClassId = base.heroClass;
    if (rawClass === 'swordsman' || rawClass === 'bladewarden') {
      heroClass = 'swordsman';
    } else if (
      rawClass === 'mage' ||
      rawClass === 'sorcerer' ||
      rawClass === 'spellblade'
    ) {
      heroClass = 'mage';
    }

    const rawAscended = parsed.ascendedClass as Act2AscensionId | null | undefined;
    const safeAscendedClass: Act2AscensionId | null =
      rawAscended && ACT2_ASCENSIONS[rawAscended]?.baseClass === heroClass ? rawAscended : null;

    const savedTerravoraUnlocked = hasTerravoraUnlocked({
      reclaimedContinents: Array.isArray(parsed.reclaimedContinents) ? parsed.reclaimedContinents : [],
      terravoraUnlocked: Boolean(parsed.terravoraUnlocked),
      liberatedNodes: Array.isArray(parsed.liberatedNodes) ? parsed.liberatedNodes : [],
    });

    const savedAetherisUnlocked = hasAetherisUnlocked({
      reclaimedContinents: Array.isArray(parsed.reclaimedContinents) ? parsed.reclaimedContinents : [],
      liberatedNodes: Array.isArray(parsed.liberatedNodes) ? parsed.liberatedNodes : [],
    });
    const safeAct3Ascended: Act3AscensionId | null =
      parsed.act3AscendedClass &&
      savedAetherisUnlocked &&
      ACT3_ASCENSIONS[parsed.act3AscendedClass]
        ? parsed.act3AscendedClass
        : safeAscendedClass && savedAetherisUnlocked
        ? ACT2_ASCENSIONS[safeAscendedClass]?.act3NextId ?? null
        : null;

    const heroGender: HeroGender = parsed.heroGender === 'girl' ? 'girl' : 'boy';
    const starterClassChosen =
      typeof parsed.starterClassChosen === 'boolean' ? parsed.starterClassChosen : true;

    const classDefaults = getDefaultSkillsForClass(heroClass);
    const act3StarterUlt = savedAetherisUnlocked
      ? getAct3StarterUltimate(heroClass, safeAscendedClass, safeAct3Ascended)
      : undefined;
    const mergedUnlocked = Array.from(
      new Set([
        ...(base.unlockedSkills ?? []),
        ...(parsed.unlockedSkills ?? []),
        ...(act3StarterUlt ? [act3StarterUlt.id] : []),
      ])
    ).filter((id) => SKILLS.some((s) => s.id === id && s.origin === 'Light'));

    const validEquippedSkills = (parsed.equippedSkills ?? []).filter((id) =>
      SKILLS.some(
        (s) =>
          s.id === id &&
          !s.isUltimate &&
          canHeroUseSkill(
            s,
            heroClass,
            safeAscendedClass,
            safeAct3Ascended,
            savedTerravoraUnlocked,
            savedAetherisUnlocked
          ) &&
          mergedUnlocked.includes(id)
      )
    );
    const savedUltId =
      typeof parsed.equippedUltimate === 'string' &&
      SKILLS.some(
        (s) =>
          s.id === parsed.equippedUltimate &&
          s.isUltimate &&
          canHeroUseSkill(
            s,
            heroClass,
            safeAscendedClass,
            safeAct3Ascended,
            savedTerravoraUnlocked,
            savedAetherisUnlocked
          ) &&
          mergedUnlocked.includes(s.id)
      )
        ? parsed.equippedUltimate
        : classDefaults.equippedUltimate;

    const equippedRaw = { ...base.equipped, ...(parsed.equipped ?? {}) };
    const equipped: Record<EquipSlot, GearItem | null> = {
      weapon: migrateGear(equippedRaw.weapon),
      offhand: migrateGear(equippedRaw.offhand),
      helm: migrateGear(equippedRaw.helm),
      armor: migrateGear(equippedRaw.armor),
      boots: migrateGear(equippedRaw.boots),
    };

    const inventory = Array.isArray(parsed.inventory)
      ? parsed.inventory.map(migrateGear).filter((g): g is GearItem => Boolean(g))
      : base.inventory;
    const actScopeBase = {
      highestStage: typeof parsed.highestStage === 'number' ? parsed.highestStage : base.highestStage,
      reclaimedContinents: Array.isArray(parsed.reclaimedContinents) ? parsed.reclaimedContinents : [],
      terravoraUnlocked: savedTerravoraUnlocked,
      liberatedNodes: Array.isArray(parsed.liberatedNodes) ? parsed.liberatedNodes : [],
    };
    const dynHeroMax = getMaxHeroLevel(actScopeBase);
    const savedHeroLv = Math.max(
      1,
      Math.min(dynHeroMax, Math.floor(Number(parsed.level ?? base.level)))
    );
    const actScope = {
      ...actScopeBase,
      level: savedHeroLv,
    };
    const dynRankMax = getMaxRankIndex(actScope);
    const dynSlotMax = getMaxSlotLevel(actScope);
    const dynSkillMax = getMaxSkillLevel(actScope);
    const dynSkillRarityMax = getMaxSkillRarity(actScope);
    const dynFamMax = getMaxFamiliarLevel(actScope);

    const slotLevels: Record<EquipSlot, number> = {
      weapon: Math.max(
        1,
        Math.min(
          dynSlotMax,
          parsed.slotLevels?.weapon ?? equippedRaw.weapon?.enhanceLevel ?? base.slotLevels.weapon
        )
      ),
      offhand: Math.max(
        1,
        Math.min(
          dynSlotMax,
          parsed.slotLevels?.offhand ?? equippedRaw.offhand?.enhanceLevel ?? base.slotLevels.offhand
        )
      ),
      helm: Math.max(
        1,
        Math.min(
          dynSlotMax,
          parsed.slotLevels?.helm ?? equippedRaw.helm?.enhanceLevel ?? base.slotLevels.helm
        )
      ),
      armor: Math.max(
        1,
        Math.min(
          dynSlotMax,
          parsed.slotLevels?.armor ?? equippedRaw.armor?.enhanceLevel ?? base.slotLevels.armor
        )
      ),
      boots: Math.max(
        1,
        Math.min(
          dynSlotMax,
          parsed.slotLevels?.boots ?? equippedRaw.boots?.enhanceLevel ?? base.slotLevels.boots
        )
      ),
    };

    return {
      ...base,
      ...parsed,
      heroClass,
      heroGender,
      starterClassChosen,
      ascendedClass: safeAscendedClass,
      terravoraUnlocked: savedTerravoraUnlocked,
      energy:
        typeof parsed.energy === 'number'
          ? Math.max(0, Math.min(300, parsed.energy))
          : base.energy,
      prayerSeals: typeof parsed.prayerSeals === 'number' ? parsed.prayerSeals : base.prayerSeals,
      specialPrayerSeals:
        typeof parsed.specialPrayerSeals === 'number'
          ? Math.max(0, Math.floor(parsed.specialPrayerSeals))
          : base.specialPrayerSeals ?? 0,
      skillEssence:
        typeof parsed.skillEssence === 'number' ? parsed.skillEssence : base.skillEssence,
      prayersToday: typeof parsed.prayersToday === 'number' ? parsed.prayersToday : base.prayersToday,
      prayerPity: typeof parsed.prayerPity === 'number' ? parsed.prayerPity : base.prayerPity,
      specialPrayerPity:
        typeof parsed.specialPrayerPity === 'number'
          ? Math.max(0, Math.floor(parsed.specialPrayerPity))
          : base.specialPrayerPity ?? 0,
      prayerFocusClass:
        parsed.prayerFocusClass === 'swordsman' || parsed.prayerFocusClass === 'mage'
          ? parsed.prayerFocusClass
          : heroClass,
      specialPrayerTargetClass:
        parsed.specialPrayerTargetClass === 'swordsman' ||
        parsed.specialPrayerTargetClass === 'mage' ||
        parsed.specialPrayerTargetClass === 'knight' ||
        parsed.specialPrayerTargetClass === 'assassin' ||
        parsed.specialPrayerTargetClass === 'cleric' ||
        parsed.specialPrayerTargetClass === 'sorcerer' ||
        parsed.specialPrayerTargetClass === 'paladin' ||
        parsed.specialPrayerTargetClass === 'slayer' ||
        parsed.specialPrayerTargetClass === 'priest' ||
        parsed.specialPrayerTargetClass === 'archmage'
          ? parsed.specialPrayerTargetClass
          : heroClass,
      classBadges: { ...base.classBadges, ...(parsed.classBadges ?? {}) },
      level: Math.max(1, Math.min(dynHeroMax, Math.floor(Number(parsed.level ?? base.level)))),
      materials: {
        ore: parsed.materials?.ore ?? base.materials.ore,
        refinedOre: parsed.materials?.refinedOre ?? base.materials.refinedOre,
        astralOre: parsed.materials?.astralOre ?? base.materials.astralOre,
        wood: parsed.materials?.wood ?? base.materials.wood,
        stone: parsed.materials?.stone ?? base.materials.stone,
        seaGlass: parsed.materials?.seaGlass ?? base.materials.seaGlass,
        coralAmber: parsed.materials?.coralAmber ?? base.materials.coralAmber,
        abyssalPearl: parsed.materials?.abyssalPearl ?? base.materials.abyssalPearl,
        ochreShard: parsed.materials?.ochreShard ?? base.materials.ochreShard ?? 0,
        ironrootAmber: parsed.materials?.ironrootAmber ?? base.materials.ironrootAmber ?? 0,
        slagQuartz: parsed.materials?.slagQuartz ?? base.materials.slagQuartz ?? 0,
        basaltCore: parsed.materials?.basaltCore ?? base.materials.basaltCore ?? 0,
        sunforgeRelic: parsed.materials?.sunforgeRelic ?? base.materials.sunforgeRelic ?? 0,
        spiritDew: parsed.materials?.spiritDew ?? base.materials.spiritDew,
        soulFruit: parsed.materials?.soulFruit ?? base.materials.soulFruit,
        emberRoot: parsed.materials?.emberRoot ?? base.materials.emberRoot ?? 0,
        tideKelp: parsed.materials?.tideKelp ?? base.materials.tideKelp ?? 0,
        iceDew: parsed.materials?.iceDew ?? base.materials.iceDew ?? 0,
        abyssalPrism: parsed.materials?.abyssalPrism ?? base.materials.abyssalPrism ?? 0,
      },
      highestStage: savedTerravoraUnlocked
        ? Math.max(57, Math.min(STAGES.length, Number(parsed.highestStage ?? base.highestStage)))
        : Math.min(56, Math.max(1, Number(parsed.highestStage ?? base.highestStage))),
      settlementLevels:
        parsed.settlementLevels && typeof parsed.settlementLevels === 'object'
          ? parsed.settlementLevels
          : base.settlementLevels,
      slotLevels,
      equipped,
      inventory,
      unlockedSkills: mergedUnlocked,
      equippedSkills:
        validEquippedSkills.length > 0 ? validEquippedSkills.slice(0, 3) : classDefaults.equippedSkills,
      equippedUltimate: savedUltId,
      skillShards: { ...base.skillShards, ...(parsed.skillShards ?? {}) },
      skillRarities: (() => {
        const out: Record<string, Rarity> = { ...base.skillRarities };
        const maxSkillRarIdx = RARITY_ORDER.indexOf(dynSkillRarityMax);
        if (parsed.skillRarities && typeof parsed.skillRarities === 'object') {
          Object.entries(parsed.skillRarities).forEach(([k, v]) => {
            const mig = migrateRarity(v as string);
            out[k] = RARITY_ORDER.indexOf(mig) > maxSkillRarIdx ? dynSkillRarityMax : mig;
          });
        }
        // Enforce minimum rarity floor (Act III skills start at Epic, Act II at Rare)
        mergedUnlocked.forEach((skId) => {
          const skDef = SKILLS.find((s) => s.id === skId);
          if (!skDef) return;
          const minRar = getSkillMinRarity(skDef);
          const minIdx = RARITY_ORDER.indexOf(minRar);
          const curRar = out[skId] ?? minRar;
          const curIdx = RARITY_ORDER.indexOf(curRar);
          if (curIdx < minIdx) {
            out[skId] = RARITY_ORDER.indexOf(minRar) > maxSkillRarIdx ? dynSkillRarityMax : minRar;
          }
        });
        return out;
      })(),
      skillStars: (() => {
        const out: Record<string, number> = { ...base.skillStars };
        if (parsed.skillStars && typeof parsed.skillStars === 'object') {
          Object.entries(parsed.skillStars).forEach(([k, v]) => {
            if (typeof v === 'number') {
              out[k] = Math.max(0, Math.min(SKILL_MAX_STARS, Math.floor(v)));
            }
          });
        }
        return out;
      })(),
      skillLevels: (() => {
        const out: Record<string, number> = { ...base.skillLevels };
        if (parsed.skillLevels && typeof parsed.skillLevels === 'object') {
          Object.entries(parsed.skillLevels).forEach(([k, v]) => {
            if (typeof v === 'number') {
              out[k] = Math.max(1, Math.min(dynSkillMax, Math.floor(v)));
            }
          });
        }
        return out;
      })(),
      familiarUnlocked: Boolean(
        parsed.familiarUnlocked ||
          base.familiarUnlocked ||
          (typeof parsed.highestStage === 'number' && parsed.highestStage >= 18) ||
          (Array.isArray(parsed.reclaimedContinents) &&
            parsed.reclaimedContinents.includes('water'))
      ),
      activeFamiliarId:
        parsed.activeFamiliarId ?? base.activeFamiliarId ?? null,
      ownedFamiliars: (() => {
        const out: Record<string, number> = { ...base.ownedFamiliars };
        if (parsed.ownedFamiliars && typeof parsed.ownedFamiliars === 'object') {
          Object.entries(parsed.ownedFamiliars).forEach(([k, v]) => {
            if (typeof v === 'number' && v > 0) {
              out[k] = Math.max(1, Math.min(dynFamMax, Math.floor(v)));
            }
          });
        }
        return out;
      })(),
      familiarSkillTrees: (() => {
        const out: Record<string, Record<string, number>> = {};
        if (parsed.familiarSkillTrees && typeof parsed.familiarSkillTrees === 'object') {
          Object.entries(parsed.familiarSkillTrees).forEach(([famId, tree]) => {
            if (tree && typeof tree === 'object') {
              const cleanTree: Record<string, number> = {};
              Object.entries(tree as Record<string, unknown>).forEach(([nId, rk]) => {
                if (typeof rk === 'number' && Number.isFinite(rk) && rk >= 0) {
                  cleanTree[nId] = Math.floor(rk);
                }
              });
              out[famId] = cleanTree;
            }
          });
        }
        return out;
      })(),
      combatMode: 'turn_based',
      battleSpeed: parsed.battleSpeed === 2 || parsed.battleSpeed === 3 ? parsed.battleSpeed : 1,
      autoAdvance: parsed.autoAdvance ?? true,
      musicEnabled: parsed.musicEnabled ?? true,
      statsTracker: {
        kills: parsed.statsTracker?.kills ?? base.statsTracker.kills,
        enhances: parsed.statsTracker?.enhances ?? base.statsTracker.enhances,
        prayers: parsed.statsTracker?.prayers ?? base.statsTracker.prayers,
        bosses: parsed.statsTracker?.bosses ?? base.statsTracker.bosses,
      },
      reclaimedContinents: (parsed.reclaimedContinents ?? base.reclaimedContinents).filter(
        (id) => id !== 'nexus'
      ),
      activatedShrines: Array.isArray(parsed.activatedShrines)
        ? parsed.activatedShrines
        : base.activatedShrines,
      salvagedNodes:
        parsed.salvagedNodes && typeof parsed.salvagedNodes === 'object'
          ? parsed.salvagedNodes
          : base.salvagedNodes,
      completedContracts: Array.isArray(parsed.completedContracts)
        ? parsed.completedContracts
        : base.completedContracts,
      clearedOutposts: Array.isArray(parsed.clearedOutposts)
        ? parsed.clearedOutposts
        : base.clearedOutposts,
      liberatedNodes: Array.isArray(parsed.liberatedNodes)
        ? parsed.liberatedNodes
        : base.liberatedNodes,
      discoveredLore: Array.isArray(parsed.discoveredLore)
        ? parsed.discoveredLore
        : base.discoveredLore,
      localeExplored:
        parsed.localeExplored && typeof parsed.localeExplored === 'object'
          ? parsed.localeExplored
          : {},
      smugglerUnlocked: Boolean(parsed.smugglerUnlocked ?? base.smugglerUnlocked),
      currentContinentId:
        parsed.currentContinentId && CONTINENTS.some((c) => c.id === parsed.currentContinentId)
          ? parsed.currentContinentId
          : base.currentContinentId,
      rankIndex: (() => {
        const savedLv = Math.max(
          1,
          Math.min(dynHeroMax, Number(parsed.level ?? base.level))
        );
        if (parsed.rankTierVersion === 2 && typeof parsed.rankIndex === 'number') {
          return Math.max(0, Math.min(dynRankMax, Math.floor(parsed.rankIndex)));
        }
        return Math.max(0, Math.min(dynRankMax, Math.floor((savedLv - 1) / 5)));
      })(),
      rankTierVersion: 2,
      codexGear: Array.isArray(parsed.codexGear) ? parsed.codexGear : base.codexGear,
      codexEnemies: Array.isArray(parsed.codexEnemies) ? parsed.codexEnemies : base.codexEnemies,
      codexEnemyNames: Array.isArray(parsed.codexEnemyNames)
        ? parsed.codexEnemyNames.filter((n): n is string => typeof n === 'string')
        : base.codexEnemyNames ?? [],
      dungeonClears: (() => {
        const out: Partial<Record<DungeonId, DungeonDifficulty[]>> = {};
        if (parsed.dungeonClears && typeof parsed.dungeonClears === 'object') {
          Object.entries(parsed.dungeonClears).forEach(([k, v]) => {
            if (Array.isArray(v)) {
              out[k as DungeonId] = v.filter(
                (d): d is DungeonDifficulty => d === 'normal' || d === 'hard' || d === 'insane'
              );
            }
          });
        }
        const fcSet = new Set<DungeonDifficulty>(out.frostcrown ?? []);
        if (
          parsed.frostspireNormalCleared ||
          (Array.isArray(parsed.liberatedNodes) && parsed.liberatedNodes.includes('frostcrown_spire'))
        ) {
          fcSet.add('normal');
        }
        if (parsed.frostspireHardCleared) fcSet.add('hard');
        if (fcSet.size > 0) out.frostcrown = Array.from(fcSet);

        const pyrSet = new Set<DungeonDifficulty>(out.sun_pyramid ?? []);
        if (Array.isArray(parsed.liberatedNodes) && parsed.liberatedNodes.includes('sun_pyramid')) {
          pyrSet.add('normal');
        }
        if (pyrSet.size > 0) out.sun_pyramid = Array.from(pyrSet);
        return out;
      })(),
      ...(() => {
        const rawReserve = normalizeTroops(parsed.armyReserve);
        const rawQueue = Array.isArray(parsed.trainingQueue)
          ? (parsed.trainingQueue as TrainingBatch[]).filter(
              (b) => b && TROOP_UNIT_IDS.includes(b.unitId) && b.count > 0
            )
          : [];
        const resolved = resolveActiveTrainingQueue(rawQueue, rawReserve, Date.now());
        const nextReserve = { ...resolved.nextReserve };
        const nextGarrisons: Record<string, ReturnType<typeof createEmptyTroops>> = {};
        if (parsed.townGarrisons && typeof parsed.townGarrisons === 'object') {
          const allHubs = CONTINENTS.flatMap((c) => c.settlements ?? []);
          const levels =
            parsed.settlementLevels && typeof parsed.settlementLevels === 'object'
              ? (parsed.settlementLevels as Record<string, number>)
              : {};
          Object.entries(parsed.townGarrisons).forEach(([townId, counts]) => {
            const norm = normalizeTroops(counts);
            const hub = allHubs.find((s) => s.id === townId);
            const cap = getTownGarrisonCap(hub?.tier ?? 'settlement', levels[townId] ?? 1);
            let remaining = cap;
            const capped = createEmptyTroops();
            for (const uid of TROOP_UNIT_IDS) {
              const keep = Math.min(norm[uid], remaining);
              const overflow = norm[uid] - keep;
              capped[uid] = keep;
              remaining -= keep;
              if (overflow > 0) {
                nextReserve[uid] = (nextReserve[uid] ?? 0) + overflow;
              }
            }
            nextGarrisons[townId] = capped;
          });
        }
        const rawDispatches = Array.isArray(parsed.troopDispatches)
          ? (parsed.troopDispatches as TroopDispatchMission[]).filter(
              (d) => d && typeof d.id === 'string' && TROOP_UNIT_IDS.includes(d.unitId) && d.count > 0
            )
          : [];
        const rawPatrols: Record<string, TroopPatrolAssignment> = {};
        if (parsed.mapPatrols && typeof parsed.mapPatrols === 'object') {
          Object.entries(parsed.mapPatrols as Record<string, TroopPatrolAssignment>).forEach(
            ([regionId, entry]) => {
              if (!entry || typeof entry !== 'object') return;
              rawPatrols[regionId] = {
                regionId,
                units: normalizeTroops(entry.units),
                pendingGold: Math.max(0, Math.floor(entry.pendingGold ?? 0)),
                pendingOre: Math.max(0, Math.floor(entry.pendingOre ?? 0)),
                pendingShards: Math.max(0, Math.floor(entry.pendingShards ?? 0)),
                pendingCrests: Math.max(0, Math.floor(entry.pendingCrests ?? 0)),
                startedAt: typeof entry.startedAt === 'number' ? entry.startedAt : Date.now(),
              };
            }
          );
        }
        return {
          ...(() => {
            const draftForReg = {
              armyCorps: parsed.armyCorps,
              regiments: parsed.regiments,
              armyReserve: nextReserve,
              armyTier2: normalizeTroops(parsed.armyTier2),
              townGarrisons: nextGarrisons,
              mapPatrols: rawPatrols,
              reclaimedContinents: Array.isArray(parsed.reclaimedContinents)
                ? parsed.reclaimedContinents
                : base.reclaimedContinents,
              liberatedNodes: Array.isArray(parsed.liberatedNodes)
                ? parsed.liberatedNodes
                : base.liberatedNodes,
            };
            const migratedRegs = deriveRegimentsFromLegacyState(draftForReg);
            const migratedCorps = deriveCorpsFromState({
              ...draftForReg,
              regiments: migratedRegs,
            });
            const syncedBuckets = syncLegacyTroopBucketsFromCorps(migratedCorps, draftForReg);
            return {
              regiments: migratedRegs,
              armyCorps: migratedCorps,
              barracksAutoRecruit: Boolean(parsed.barracksAutoRecruit ?? false),
              barracksLastRecruitAt:
                typeof parsed.barracksLastRecruitAt === 'number'
                  ? parsed.barracksLastRecruitAt
                  : Date.now(),
              armyReserve: syncedBuckets.armyReserve,
              armyTier2: syncedBuckets.armyTier2,
              armyTier3: createEmptyTroops(),
              townGarrisons: syncedBuckets.townGarrisons,
              mapPatrols: syncedBuckets.mapPatrols,
            };
          })(),
          classCrests: normalizeTroops(parsed.classCrests),
          troopDispatches: rawDispatches,
          patrolLastTickAt:
            typeof parsed.patrolLastTickAt === 'number' ? parsed.patrolLastTickAt : Date.now(),
          siegeBuff:
            parsed.siegeBuff && typeof parsed.siegeBuff === 'object' ? parsed.siegeBuff : null,
          trainingQueue: resolved.nextQueue,
        };
      })(),
      townThreats: (() => {
        if (!parsed.townThreats || typeof parsed.townThreats !== 'object') {
          return base.townThreats;
        }
        const allHubs = CONTINENTS.flatMap((c) => c.settlements ?? []);
        const levels =
          parsed.settlementLevels && typeof parsed.settlementLevels === 'object'
            ? (parsed.settlementLevels as Record<string, number>)
            : {};
        const normalized: Record<string, TownThreatState> = {};
        Object.entries(parsed.townThreats as Record<string, TownThreatState>).forEach(
          ([townId, th]) => {
            if (!th || typeof th !== 'object') return;
            const hub = allHubs.find((s) => s.id === townId);
            const lv = levels[townId] ?? 1;
            normalized[townId] = {
              ...th,
              requiredTroops: getRecaptureRequiredTroops(
                hub?.tier ?? 'settlement',
                lv,
                townId,
                th.factionId
              ),
            };
          }
        );
        return normalized;
      })(),
      lastRaidRollAt:
        typeof parsed.lastRaidRollAt === 'number' ? parsed.lastRaidRollAt : Date.now(),
      lastFactionWarRollAt:
        typeof parsed.lastFactionWarRollAt === 'number' ? parsed.lastFactionWarRollAt : Date.now(),
      cathedralHighestFloor: Math.max(
        0,
        Math.min(
          CATHEDRAL_TOTAL_FLOORS,
          Math.floor(Number(parsed.cathedralHighestFloor ?? base.cathedralHighestFloor ?? 0))
        )
      ),
      cathedralAutoClimb: Boolean(
        parsed.cathedralAutoClimb ?? base.cathedralAutoClimb ?? false
      ),
      cathedralKeys: Math.max(
        0,
        Math.min(
          CATHEDRAL_KEY_MAX,
          Math.floor(Number(parsed.cathedralKeys ?? base.cathedralKeys ?? CATHEDRAL_KEY_MAX))
        )
      ),
      cathedralLastKeyAt:
        typeof parsed.cathedralLastKeyAt === 'number' ? parsed.cathedralLastKeyAt : Date.now(),
      cathedralClaimedGoals: Array.isArray(parsed.cathedralClaimedGoals)
        ? parsed.cathedralClaimedGoals.filter((n): n is number => typeof n === 'number')
        : base.cathedralClaimedGoals ?? [],
      minesHighestSubFloor: Math.max(
        0,
        Math.min(
          MINES_TOTAL_SUBFLOORS,
          Math.floor(Number(parsed.minesHighestSubFloor ?? base.minesHighestSubFloor ?? 0))
        )
      ),
      minesAutoClimb: Boolean(parsed.minesAutoClimb ?? base.minesAutoClimb ?? false),
      minesClaimedGoals: Array.isArray(parsed.minesClaimedGoals)
        ? parsed.minesClaimedGoals.filter((n): n is number => typeof n === 'number')
        : base.minesClaimedGoals ?? [],
      repairedBridges: Array.isArray(parsed.repairedBridges)
        ? parsed.repairedBridges.filter((b): b is string => typeof b === 'string')
        : base.repairedBridges ?? [],
      earthBlessing:
        parsed.earthBlessing && typeof parsed.earthBlessing === 'object'
          ? parsed.earthBlessing
          : base.earthBlessing ?? null,
      frostspireNormalCleared: Boolean(
        parsed.frostspireNormalCleared ?? base.frostspireNormalCleared ?? false
      ),
      frostspireHardCleared: Boolean(
        parsed.frostspireHardCleared ?? base.frostspireHardCleared ?? false
      ),
      frostspireCrests: Math.max(
        0,
        Math.floor(Number(parsed.frostspireCrests ?? base.frostspireCrests ?? 0))
      ),
      clearedMaterialDungeons: Array.isArray(parsed.clearedMaterialDungeons)
        ? parsed.clearedMaterialDungeons.filter((id): id is number => typeof id === 'number')
        : base.clearedMaterialDungeons ?? [],
      materialSweepsUsedToday:
        typeof parsed.materialSweepsUsedToday === 'number' && Number.isFinite(parsed.materialSweepsUsedToday)
          ? Math.max(0, Math.floor(parsed.materialSweepsUsedToday))
          : 0,
      materialSweepsDay:
        typeof parsed.materialSweepsDay === 'string'
          ? parsed.materialSweepsDay
          : getTodayDayKey(),
      gatherToolsDay:
        typeof parsed.gatherToolsDay === 'string'
          ? parsed.gatherToolsDay
          : getTodayDayKey(),
      axeUsesRemaining:
        typeof parsed.axeUsesRemaining === 'number' && Number.isFinite(parsed.axeUsesRemaining)
          ? Math.max(0, Math.min(MAX_GATHER_TOOL_USES, Math.floor(parsed.axeUsesRemaining)))
          : MAX_GATHER_TOOL_USES,
      pickaxeUsesRemaining:
        typeof parsed.pickaxeUsesRemaining === 'number' && Number.isFinite(parsed.pickaxeUsesRemaining)
          ? Math.max(0, Math.min(MAX_GATHER_TOOL_USES, Math.floor(parsed.pickaxeUsesRemaining)))
          : MAX_GATHER_TOOL_USES,
      raidSuppressionUntil:
        parsed.raidSuppressionUntil && typeof parsed.raidSuppressionUntil === 'object'
          ? {
              bandits:
                typeof parsed.raidSuppressionUntil.bandits === 'number'
                  ? parsed.raidSuppressionUntil.bandits
                  : undefined,
              darkness:
                typeof parsed.raidSuppressionUntil.darkness === 'number'
                  ? parsed.raidSuppressionUntil.darkness
                  : undefined,
            }
          : undefined,
      bountyHeat: Math.max(
        0,
        Math.min(5, Math.round(Number(parsed.bountyHeat ?? base.bountyHeat ?? 1)))
      ),
      bribedMercenaries:
        parsed.bribedMercenaries && typeof parsed.bribedMercenaries === 'object'
          ? Object.fromEntries(
              Object.entries(parsed.bribedMercenaries as Record<string, unknown>).filter(
                (entry): entry is [string, number] =>
                  typeof entry[0] === 'string' &&
                  typeof entry[1] === 'number' &&
                  Number.isFinite(entry[1]) &&
                  entry[1] > 0
              )
            )
          : base.bribedMercenaries ?? {},
      mercAmbushGraceUntil:
        typeof parsed.mercAmbushGraceUntil === 'number' &&
        Number.isFinite(parsed.mercAmbushGraceUntil)
          ? parsed.mercAmbushGraceUntil
          : base.mercAmbushGraceUntil ?? 0,
      discoveredMercenaries: Array.isArray(parsed.discoveredMercenaries)
        ? parsed.discoveredMercenaries.filter((id): id is string => typeof id === 'string')
        : base.discoveredMercenaries ?? [],
      defeatedMercenaries: Array.isArray(parsed.defeatedMercenaries)
        ? parsed.defeatedMercenaries.filter((id): id is string => typeof id === 'string')
        : base.defeatedMercenaries ?? [],
      activeMercenaries: Array.isArray(parsed.activeMercenaries)
        ? (() => {
            const defeatedSet = new Set(
              Array.isArray(parsed.defeatedMercenaries)
                ? parsed.defeatedMercenaries.filter((id): id is string => typeof id === 'string')
                : base.defeatedMercenaries ?? []
            );
            return (parsed.activeMercenaries as ActiveMercenaryTracker[]).filter(
              (m) =>
                m &&
                typeof m.id === 'string' &&
                !defeatedSet.has(m.id) &&
                typeof m.x === 'number' &&
                typeof m.z === 'number'
            );
          })()
        : base.activeMercenaries ?? [],
      trackedMercenaryId:
        typeof parsed.trackedMercenaryId === 'string' ? parsed.trackedMercenaryId : null,
      orderClues: Array.isArray(parsed.orderClues)
        ? parsed.orderClues.filter((id): id is string => typeof id === 'string')
        : base.orderClues ?? [],
      revealedOrderNodes: Array.isArray(parsed.revealedOrderNodes)
        ? parsed.revealedOrderNodes.filter((id): id is string => typeof id === 'string')
        : base.revealedOrderNodes ?? [],
      escapedOrderNodes: Array.isArray(parsed.escapedOrderNodes)
        ? parsed.escapedOrderNodes.filter((id): id is string => typeof id === 'string')
        : base.escapedOrderNodes ?? [],
      defeatedOrderNodes: Array.isArray(parsed.defeatedOrderNodes)
        ? parsed.defeatedOrderNodes.filter((id): id is string => typeof id === 'string')
        : base.defeatedOrderNodes ?? [],
      seenStoryBeats: Array.isArray(parsed.seenStoryBeats)
        ? parsed.seenStoryBeats.filter((id): id is string => typeof id === 'string')
        : base.seenStoryBeats ?? [],
      autoGarrisonTopUp: Boolean(parsed.autoGarrisonTopUp ?? base.autoGarrisonTopUp ?? false),
      overflowExp: Math.max(0, Math.floor(Number(parsed.overflowExp ?? base.overflowExp ?? 0))),
      rerollTokens: Math.max(0, Math.floor(Number(parsed.rerollTokens ?? base.rerollTokens ?? 0))),
      lockTokens: Math.max(0, Math.floor(Number(parsed.lockTokens ?? base.lockTokens ?? 0))),
      activeCauldronBuff:
        parsed.activeCauldronBuff &&
        typeof parsed.activeCauldronBuff === 'object' &&
        typeof parsed.activeCauldronBuff.id === 'string' &&
        typeof parsed.activeCauldronBuff.battlesRemaining === 'number' &&
        parsed.activeCauldronBuff.battlesRemaining > 0
          ? parsed.activeCauldronBuff
          : null,
      ...(() => {
        const seed =
          typeof parsed.dailyRefreshSeed === 'number' && Number.isFinite(parsed.dailyRefreshSeed)
            ? Math.max(0, Math.floor(parsed.dailyRefreshSeed))
            : 0;
        const effKey = getEffectiveDailyKey({ dailyRefreshSeed: seed });
        const sameDay = parsed.dailyBountiesDay === effKey;
        const sameContractDay = parsed.dailyContractsDay === effKey;
        return {
          dailyRefreshSeed: seed,
          dailyCustomResetAt:
            typeof parsed.dailyCustomResetAt === 'number' && parsed.dailyCustomResetAt > 0
              ? parsed.dailyCustomResetAt
              : null,
          dailyBonusClaimedKey:
            typeof parsed.dailyBonusClaimedKey === 'string' && parsed.dailyBonusClaimedKey === effKey
              ? effKey
              : null,
          dailyBountiesDay: effKey,
          dailyBountyProgress:
            sameDay && parsed.dailyBountyProgress && typeof parsed.dailyBountyProgress === 'object'
              ? parsed.dailyBountyProgress
              : {},
          claimedDailyBounties:
            sameDay && Array.isArray(parsed.claimedDailyBounties)
              ? parsed.claimedDailyBounties.filter((id): id is string => typeof id === 'string')
              : [],
          dailyContractsDay: effKey,
          dailyContractsCompleted:
            sameContractDay && Array.isArray(parsed.dailyContractsCompleted)
              ? parsed.dailyContractsCompleted.filter((id): id is string => typeof id === 'string')
              : [],
        };
      })(),
      loadoutPresets: Array.isArray(parsed.loadoutPresets)
        ? [0, 1, 2].map((i) => {
            const p = (parsed.loadoutPresets as Array<LoadoutPreset | null>)[i];
            if (p && typeof p === 'object' && (p.heroClass === 'swordsman' || p.heroClass === 'mage')) {
              return p;
            }
            return null;
          })
        : [null, null, null],
      act1FinaleClaimed: Boolean(parsed.act1FinaleClaimed ?? base.act1FinaleClaimed ?? false),
      smugglerPurchases:
        parsed.smugglerPurchases && typeof parsed.smugglerPurchases === 'object'
          ? (parsed.smugglerPurchases as Record<string, number>)
          : base.smugglerPurchases ?? {},
      act1GuideSeen:
        typeof parsed.act1GuideSeen === 'boolean'
          ? parsed.act1GuideSeen
          : Number(parsed.highestStage ?? 1) >= 20,
      act2GuideSeen:
        typeof parsed.act2GuideSeen === 'boolean'
          ? parsed.act2GuideSeen
          : Boolean(
              Array.isArray(parsed.reclaimedContinents) &&
                parsed.reclaimedContinents.includes('earth')
            ),
      dailyFreePrayerDay:
        typeof parsed.dailyFreePrayerDay === 'string' ? parsed.dailyFreePrayerDay : '',
      familiarStars: (() => {
        const out: Record<string, number> = { ...(base.familiarStars ?? {}) };
        if (parsed.familiarStars && typeof parsed.familiarStars === 'object') {
          Object.entries(parsed.familiarStars as Record<string, unknown>).forEach(([k, v]) => {
            if (typeof v === 'number' && Number.isFinite(v)) {
              out[k] = Math.max(1, Math.min(5, Math.floor(v)));
            }
          });
        }
        return out;
      })(),
      familiarHatchPity: Math.max(
        0,
        Math.min(FAMILIAR_EGG_PITY_CAP - 1, Math.floor(Number(parsed.familiarHatchPity ?? 0)))
      ),
      lastFamiliarPetDay:
        typeof parsed.lastFamiliarPetDay === 'string' ? parsed.lastFamiliarPetDay : '',
      fortuneKeys: Math.max(0, Math.floor(Number(parsed.fortuneKeys ?? 0))),
      fortuneChestPulls: Math.max(0, Math.floor(Number(parsed.fortuneChestPulls ?? 0))),
      fortuneChestLevel: Math.max(1, Math.floor(Number(parsed.fortuneChestLevel ?? 1))),
      fortuneChestXp: Math.max(0, Math.floor(Number(parsed.fortuneChestXp ?? 0))),
      ...(() => {
        const migratedRelics = migrateLegacyCuriosToRelics(
          parsed.relics && typeof parsed.relics === 'object'
            ? (parsed.relics as Record<string, number>)
            : undefined,
          parsed.relicCurios && typeof parsed.relicCurios === 'object'
            ? (parsed.relicCurios as Record<string, number>)
            : undefined
        );
        const norm = normalizeRelicLoadoutState({
          relics: migratedRelics,
          relicStars:
            parsed.relicStars && typeof parsed.relicStars === 'object'
              ? (parsed.relicStars as Record<string, number>)
              : undefined,
          equippedRelics: Array.isArray(parsed.equippedRelics)
            ? (parsed.equippedRelics as Array<string | null>)
            : undefined,
          relicSlotLevels: Array.isArray(parsed.relicSlotLevels)
            ? (parsed.relicSlotLevels as number[])
            : undefined,
          relicResonanceFloor:
            typeof parsed.relicResonanceFloor === 'number'
              ? parsed.relicResonanceFloor
              : undefined,
          highestStage:
            typeof parsed.highestStage === 'number' ? parsed.highestStage : base.highestStage,
          level: typeof parsed.level === 'number' ? parsed.level : base.level,
          rankIndex: typeof parsed.rankIndex === 'number' ? parsed.rankIndex : base.rankIndex,
          reclaimedContinents: Array.isArray(parsed.reclaimedContinents)
            ? (parsed.reclaimedContinents as string[])
            : base.reclaimedContinents,
        });
        return {
          relics: norm.relics,
          relicStars: norm.relicStars,
          equippedRelics: norm.equippedRelics,
          relicSlotLevels: norm.relicSlotLevels,
          relicResonanceFloor: norm.relicResonanceFloor,
        };
      })(),
      relicShards: (() => {
        const out: Record<string, number> = {};
        if (parsed.relicShards && typeof parsed.relicShards === 'object') {
          Object.entries(parsed.relicShards as Record<string, unknown>).forEach(([k, v]) => {
            if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
              out[k] = Math.floor(v);
            }
          });
        }
        return out;
      })(),
      relicDust: Math.max(0, Math.floor(Number(parsed.relicDust ?? 0))),
      relicPulls: Math.max(0, Math.floor(Number(parsed.relicPulls ?? 0))),
      relicPityEpic: Math.max(
        0,
        Math.floor(Number(parsed.relicPityEpic ?? parsed.relicPityRare ?? 0))
      ),
      relicPityLegendary: Math.max(0, Math.floor(Number(parsed.relicPityLegendary ?? 0))),
      relicPityMythic: Math.max(0, Math.floor(Number(parsed.relicPityMythic ?? 0))),
      autoSalvageRule:
        parsed.autoSalvageRule === 'below_rare' ||
        parsed.autoSalvageRule === 'below_epic' ||
        parsed.autoSalvageRule === 'lower_power'
          ? parsed.autoSalvageRule
          : 'off',
      autoSalvageOffClass: Boolean(parsed.autoSalvageOffClass ?? false),
      autoLockRarity:
        parsed.autoLockRarity === 'legendary' || parsed.autoLockRarity === 'mythic'
          ? parsed.autoLockRarity
          : 'off',
      dailyFreeRelicDay:
        typeof parsed.dailyFreeRelicDay === 'string' ? parsed.dailyFreeRelicDay : '',
      hearthBlessing:
        parsed.hearthBlessing &&
        typeof parsed.hearthBlessing === 'object' &&
        typeof parsed.hearthBlessing.battlesRemaining === 'number' &&
        parsed.hearthBlessing.battlesRemaining > 0
          ? parsed.hearthBlessing
          : null,
      traitTokens: Math.max(0, Math.floor(Number(parsed.traitTokens ?? 0))),
      heroTraitId:
        typeof parsed.heroTraitId === 'string' && HERO_TRAIT_MAP[parsed.heroTraitId]
          ? parsed.heroTraitId
          : null,
      heroTraitPityLeg: Math.max(0, Math.floor(Number(parsed.heroTraitPityLeg ?? 0))),
      heroTraitPityMythic: Math.max(0, Math.floor(Number(parsed.heroTraitPityMythic ?? 0))),
      familiarTraits:
        parsed.familiarTraits && typeof parsed.familiarTraits === 'object'
          ? (Object.fromEntries(
              Object.entries(parsed.familiarTraits).filter(
                ([, tid]) => typeof tid === 'string' && Boolean(FAMILIAR_TRAIT_MAP[tid])
              )
            ) as Record<string, string>)
          : {},
      familiarTraitPityLeg: Math.max(0, Math.floor(Number(parsed.familiarTraitPityLeg ?? 0))),
      familiarTraitPityMythic: Math.max(0, Math.floor(Number(parsed.familiarTraitPityMythic ?? 0))),
      discoveredHeroTraits: Array.isArray(parsed.discoveredHeroTraits)
        ? Array.from(new Set(parsed.discoveredHeroTraits.filter((id) => typeof id === 'string')))
        : [],
      discoveredFamiliarTraits: Array.isArray(parsed.discoveredFamiliarTraits)
        ? Array.from(new Set(parsed.discoveredFamiliarTraits.filter((id) => typeof id === 'string')))
        : [],
      limitedBannerPulls: Math.max(0, Math.floor(Number(parsed.limitedBannerPulls ?? 0))),
      limitedBannerPity: Math.max(0, Math.floor(Number(parsed.limitedBannerPity ?? 0))),
      gemBag: (() => {
        const bag: Record<string, number> = {};
        if (parsed.gemBag && typeof parsed.gemBag === 'object') {
          Object.entries(parsed.gemBag).forEach(([rawToken, count]) => {
            const norm = normalizeGemToken(rawToken);
            if (norm && typeof count === 'number' && count > 0) {
              bag[norm] = (bag[norm] ?? 0) + Math.floor(count);
            }
          });
        }
        // Rescue any legacy gems that were previously socketed in non-weapon slots
        (['offhand', 'helm', 'armor', 'boots'] as EquipSlot[]).forEach((slot) => {
          const rawItem = equippedRaw[slot];
          if (rawItem?.gems?.length) {
            rawItem.gems.forEach((rawToken) => {
              const norm = normalizeGemToken(rawToken);
              if (norm) bag[norm] = (bag[norm] ?? 0) + 1;
            });
          }
        });
        return bag;
      })(),
      abyssalAscentTierCleared: Math.max(
        0,
        Math.min(3, Math.floor(Number(parsed.abyssalAscentTierCleared ?? 0)))
      ),
      abyssalAscentClears: Math.max(0, Math.floor(Number(parsed.abyssalAscentClears ?? 0))),
      gearSetShards: (() => {
        const out: Record<string, number> = {};
        if (parsed.gearSetShards && typeof parsed.gearSetShards === 'object') {
          Object.entries(parsed.gearSetShards as Record<string, unknown>).forEach(([k, v]) => {
            if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
              out[k] = Math.floor(v);
            }
          });
        }
        return out;
      })(),
      auctionSellerId:
        typeof parsed.auctionSellerId === 'string' && parsed.auctionSellerId.trim().length > 0
          ? parsed.auctionSellerId
          : base.auctionSellerId,
      lastSavedAt: typeof parsed.lastSavedAt === 'number' ? parsed.lastSavedAt : base.lastSavedAt,
    };
  } catch {
    return null;
  }
}

export function loadSavedState(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY) ?? localStorage.getItem(LEGACY_SAVE_KEY);
    if (!raw) return createInitialState();
    return parseSavedState(raw) ?? createInitialState();
  } catch {
    return createInitialState();
  }
}

