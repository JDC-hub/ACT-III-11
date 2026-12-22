import crypto from 'node:crypto';
import { WebSocket } from 'ws';
import {
  clamp,
  getAttackIntervalSec,
  getElementMultiplier as getElementMult,
  sanitizeText,
} from '../shared/combatMath.ts';
import {
  COOP_BOSSES,
  COOP_BOSS_MAP,
  COOP_DECISION_MS,
  COOP_DUNGEON_RELICS,
  COOP_GUARD_COOLDOWN_SEC,
  COOP_GUARD_DURATION_SEC,
  COOP_REVIVE_COOLDOWN_SEC,
  COOP_SHIELD_DURATION_SEC,
  COOP_SHIELD_LOCK_RATIO,
  COOP_SKILL_MAP,
  COOP_SPEED_MULT,
  COOP_TAUNT_COOLDOWN_SEC,
  LEGACY_COOP_BOSS_MAP,
  buildCoopDungeonNodes,
  buildCoopDungeonWaveUnits,
  buildCoopWaveUnits,
  computeActiveTeamSynergies,
  evaluateCoopDungeonRank,
  getCoopDifficultyScaling,
  getCoopShieldCapPct,
  getCoopSkillMult,
  getScaledBossStun,
  resolveCoopDifficulty,
} from '../src/data/coopData.ts';
import type {
  ClientToServerMessage,
  CoopActiveEffect,
  CoopAscensionId,
  CoopAutoTactic,
  CoopBossDef,
  CoopBossId,
  CoopBossSnapshot,
  CoopBossTelegraph,
  CoopChatMessage,
  CoopCombatEvent,
  CoopDungeonNodeDef,
  CoopDungeonRelicDef,
  CoopDungeonStateSnapshot,
  CoopElement,
  CoopFxBurst,
  CoopHeroClass,
  CoopHeroLoadoutPayload,
  CoopPlayerSnapshot,
  CoopPublicRoomSummary,
  CoopRoleId,
  CoopRoomEnemySnapshot,
  CoopRoomSnapshot,
  CoopSkillSpec,
  ServerToClientMessage,
} from '../src/data/coopData.ts';
import {
  DISCONNECT_GRACE_MS,
  MAX_PLAYERS,
  ROOM_IDLE_TTL_MS,
  SIM_SEC,
  TICK_SEC,
} from './types.ts';
import type {
  ServerDungeonState,
  ServerEnemy,
  ServerPlayer,
  ServerRoom,
  ServerSkillSlot,
  SocketMeta,
} from './types.ts';

export const rooms = new Map<string, ServerRoom>();
export const sockets = new Set<SocketMeta>();


function generateRoomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    const bytes = crypto.randomBytes(6);
    for (let i = 0; i < 6; i++) {
      code += alphabet[bytes[i] % alphabet.length];
    }
    if (!rooms.has(code)) return code;
  }
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

export function send(ws: WebSocket | null, msg: ServerToClientMessage): void {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  try {
    ws.send(JSON.stringify(msg));
  } catch {
    // Socket closed mid-send
  }
}


function resolveBossId(raw: unknown): CoopBossId {
  if (typeof raw === 'string') {
    if (raw in COOP_BOSS_MAP) return raw as CoopBossId;
    if (raw in LEGACY_COOP_BOSS_MAP) return LEGACY_COOP_BOSS_MAP[raw];
  }
  return COOP_BOSSES[0].id;
}

function resolveRole(heroClass: CoopHeroClass, asc: CoopAscensionId | null): CoopRoleId {
  if (asc === 'knight' || asc === 'assassin' || asc === 'cleric' || asc === 'sorcerer') return asc;
  return heroClass;
}

function buildServerPlayer(
  rawPayload: CoopHeroLoadoutPayload | undefined | null,
  ws: WebSocket,
  existingId?: string
): ServerPlayer {
  const payload =
    rawPayload && typeof rawPayload === 'object'
      ? rawPayload
      : ({} as Partial<CoopHeroLoadoutPayload>);
  const heroClass: CoopHeroClass = payload.heroClass === 'mage' ? 'mage' : 'swordsman';
  const heroGender: 'boy' | 'girl' = payload.heroGender === 'girl' ? 'girl' : 'boy';
  const rawAsc = payload.ascendedClass;
  const ascendedClass: CoopAscensionId | null =
    heroClass === 'swordsman' && (rawAsc === 'knight' || rawAsc === 'assassin')
      ? rawAsc
      : heroClass === 'mage' && (rawAsc === 'cleric' || rawAsc === 'sorcerer')
      ? rawAsc
      : null;
  const role = resolveRole(heroClass, ascendedClass);

  const clientId =
    existingId ??
    (typeof payload.clientId === 'string' && /^[a-zA-Z0-9_\-]{4,64}$/.test(payload.clientId)
      ? payload.clientId
      : `p_${crypto.randomBytes(6).toString('hex')}`);

  const level = Math.round(clamp(Number(payload.level ?? 1), 1, 100));
  const combatPower = Math.round(clamp(Number(payload.combatPower ?? 200), 100, 5000000));
  const st =
    payload.stats && typeof payload.stats === 'object'
      ? payload.stats
      : ({} as CoopHeroLoadoutPayload['stats']);

  const baseMaxHp = Math.round(clamp(Number(st.maxHp ?? 400), 120, 650000));
  const atk = Math.round(clamp(Number(st.atk ?? 40), 20, 90000));
  const def = Math.round(clamp(Number(st.def ?? 25), 10, 110000));
  const spd = Math.round(clamp(Number(st.spd ?? 40), 20, 600));
  const critRate = clamp(Number(st.critRate ?? 10), 0, 85);
  const critDmg = clamp(Number(st.critDmg ?? 150), 150, 360);
  const defPen = clamp(Number(st.defPen ?? 0), 0, 60);
  const skillDmgBonus = clamp(Number(st.skillDmgBonus ?? 0), 0, 90);
  const dmgRed = role === 'sorcerer' ? 0 : clamp(Number(st.dmgRed ?? 0), 0, 35);
  const lightGainBonus = clamp(Number(st.lightGainBonus ?? 0), 0, 80);

  const defaultNormals =
    heroClass === 'mage'
      ? ['mg_fire_orb', 'mg_earth_spire', 'mg_air_vortex']
      : ['sw_fire_edge', 'sw_water_surge', 'sw_earth_cleave'];
  const defaultUlt = heroClass === 'mage' ? 'mg_light_ult' : 'sw_light_ult';

  const rawSkills = Array.isArray(payload.skills) ? payload.skills.slice(0, 3) : [];
  const slots: ServerSkillSlot[] = [];
  for (let i = 0; i < 3; i++) {
    const entry = rawSkills[i];
    const spec =
      entry && typeof entry.id === 'string' && COOP_SKILL_MAP[entry.id] && !COOP_SKILL_MAP[entry.id].isUltimate
        ? COOP_SKILL_MAP[entry.id]
        : COOP_SKILL_MAP[defaultNormals[i]];
    slots.push({
      spec,
      level: Math.round(clamp(Number(entry?.level ?? 1), 1, 60)),
      rarity: sanitizeText(entry?.rarity, 16, 'common').toLowerCase(),
      stars: Math.round(clamp(Number(entry?.stars ?? 0), 0, 5)),
      cdSec: 0,
    });
  }
  const rawUlt = payload.ultimate;
  const ultSpec =
    rawUlt && typeof rawUlt.id === 'string' && COOP_SKILL_MAP[rawUlt.id] && COOP_SKILL_MAP[rawUlt.id].isUltimate
      ? COOP_SKILL_MAP[rawUlt.id]
      : COOP_SKILL_MAP[defaultUlt];
  slots.push({
    spec: ultSpec,
    level: Math.round(clamp(Number(rawUlt?.level ?? 1), 1, 60)),
    rarity: sanitizeText(rawUlt?.rarity, 16, 'common').toLowerCase(),
    stars: Math.round(clamp(Number(rawUlt?.stars ?? 0), 0, 5)),
    cdSec: 0,
  });

  const shieldCap = Math.round(baseMaxHp * getCoopShieldCapPct(role));
  return {
    id: clientId,
    displayName: sanitizeText(payload.displayName, 24, 'Adventurer'),
    heroClass,
    heroGender,
    ascendedClass,
    role,
    outfitId: sanitizeText(payload.outfitId, 40, 'default'),
    level,
    combatPower,
    ready: false,
    connected: true,
    disconnectedAt: null,
    ws,
    baseMaxHp,
    maxHp: baseMaxHp,
    hp: baseMaxHp,
    atk,
    def,
    spd,
    critRate,
    critDmg,
    defPen,
    skillDmgBonus,
    dmgRed,
    lightGainBonus,
    shield: 0,
    shieldCap,
    shieldSec: 0,
    lightGauge: 25,
    threat: role === 'knight' ? 500 : role === 'swordsman' ? 200 : 0,
    guardSec: 0,
    guardCdSec: 0,
    interceptSec: 0,
    tauntCdSec: 0,
    reviveCdSec: 0,
    focusedEnemyUid: null,
    tactic: 'balanced',
    autoAttackAccum: 0,
    relicAtkPct: 0,
    relicDefPct: 0,
    relicMaxHpPct: 0,
    relicCritRate: 0,
    relicCritDmg: 0,
    relicLightGainPct: 0,
    relicBossDmgPct: 0,
    relicPostBattleHealPct: 0,
    slots,
    effects: [],
    stats: { damageDealt: 0, healingDone: 0, damageBlocked: 0, synergiesTriggered: 0 },
    lastChatAt: 0,
    lastCastAt: 0,
  };
}

function getSynergyTotals(room: ServerRoom) {
  let healReceivedPct = 0;
  let tauntBonusSec = 0;
  let debuffedDmgPct = 0;
  let interceptPct = 0;
  let healLightBonus = 0;
  let allHpPct = 0;
  let allDmgPct = 0;
  let allLightGainPct = 0;
  let allStaggerPct = 0;
  for (const b of room.activeSynergies) {
    healReceivedPct += b.healReceivedPct ?? 0;
    tauntBonusSec += b.tauntBonusSec ?? 0;
    debuffedDmgPct += b.debuffedDmgPct ?? 0;
    interceptPct = Math.max(interceptPct, b.interceptPct ?? 0);
    healLightBonus += b.healLightBonus ?? 0;
    allHpPct += b.allHpPct ?? 0;
    allDmgPct += b.allDmgPct ?? 0;
    allLightGainPct += b.allLightGainPct ?? 0;
    allStaggerPct += b.allStaggerPct ?? 0;
  }
  return {
    healReceivedPct,
    tauntBonusSec,
    debuffedDmgPct,
    interceptPct,
    healLightBonus,
    allHpPct,
    allDmgPct,
    allLightGainPct,
    allStaggerPct,
  };
}

function pushEvent(
  room: ServerRoom,
  text: string,
  kind: CoopCombatEvent['kind'],
  color: string
): void {
  room.recentEvents.push({
    id: `ev_${crypto.randomBytes(4).toString('hex')}`,
    text,
    kind,
    color,
    ts: Date.now(),
  });
  if (room.recentEvents.length > 26) {
    room.recentEvents.splice(0, room.recentEvents.length - 26);
  }
}

function pushFxBurst(room: ServerRoom, burst: Omit<CoopFxBurst, 'id' | 'ts'>): void {
  const now = Date.now();
  room.fxBursts = room.fxBursts.filter((b) => now - b.ts <= 900);
  const isMinorPop = burst.kind === 'damage' || burst.kind === 'boss_hit';
  if (isMinorPop && room.fxBursts.length >= 10) {
    return;
  }
  room.fxBursts.push({
    ...burst,
    id: `fx_${crypto.randomBytes(4).toString('hex')}`,
    ts: now,
  });
  if (room.fxBursts.length > 10) {
    room.fxBursts = room.fxBursts.slice(-10);
  }
}

function upsertEffect(list: CoopActiveEffect[], next: CoopActiveEffect): void {
  const idx = list.findIndex((e) => e.id === next.id);
  if (idx >= 0) {
    list[idx] = {
      ...next,
      value: Math.max(list[idx].value, next.value),
      remainingSec: Math.max(list[idx].remainingSec, next.remainingSec),
    };
  } else {
    list.push(next);
  }
}

function recomputeRoomSynergies(room: ServerRoom): void {
  const roles = Array.from(room.players.values()).map((p) => p.role);
  room.activeSynergies = computeActiveTeamSynergies(roles);
}

function getAliveEnemies(room: ServerRoom): ServerEnemy[] {
  return room.enemies.filter((e) => e.hp > 0);
}

function getLeadBossEnemy(room: ServerRoom): ServerEnemy | null {
  const aliveBoss = room.enemies.find((e) => e.hp > 0 && e.isBossUnit);
  if (aliveBoss) return aliveBoss;
  const aliveFirst = room.enemies.find((e) => e.hp > 0);
  if (aliveFirst) return aliveFirst;
  return room.enemies.find((e) => e.isBossUnit) ?? room.enemies[0] ?? null;
}

function resolvePlayerTargetEnemy(room: ServerRoom, player: ServerPlayer): ServerEnemy | null {
  const alive = getAliveEnemies(room);
  if (alive.length === 0) return null;
  if (player.focusedEnemyUid) {
    const matched = alive.find((e) => e.uid === player.focusedEnemyUid);
    if (matched) return matched;
  }
  const preferred = alive.find((e) => e.isBossUnit) ?? alive[0];
  player.focusedEnemyUid = preferred.uid;
  return preferred;
}

function spawnWaveEnemies(room: ServerRoom): void {
  const def = COOP_BOSS_MAP[room.bossId] ?? COOP_BOSSES[0];
  const diff = resolveCoopDifficulty(def, room.difficulty);
  const units = buildCoopWaveUnits(def, room.waveIndex, diff, room.players.size);

  room.enemies = units.map((unit, idx) => ({
    uid: `w${room.waveIndex + 1}_e${idx}_${crypto.randomBytes(2).toString('hex')}`,
    name: unit.name,
    tier: unit.tier,
    archetype: unit.archetype,
    element: unit.element,
    hp: unit.maxHp,
    maxHp: unit.maxHp,
    shield: unit.maxShield,
    maxShield: unit.maxShield,
    shieldElement: unit.shieldElement,
    armor: unit.maxArmor,
    maxArmor: unit.maxArmor,
    atk: unit.atk,
    baseDef: unit.baseDef,
    attackIntervalSec: unit.attackIntervalSec,
    nextActionInSec: 1.5 + idx * 0.7,
    actionCycle: idx,
    stagger: 0,
    maxStagger: unit.isBossUnit ? 100 : 70,
    staggeredSec: 0,
    tauntTargetId: null,
    tauntSec: 0,
    telegraph: null,
    effects: [],
    isBossUnit: unit.isBossUnit,
    veilShieldTriggered: false,
  }));

  const lead = getLeadBossEnemy(room);
  for (const p of room.players.values()) {
    p.focusedEnemyUid = lead?.uid ?? null;
  }

  const isNyxorFinalWave =
    def.category === 'abyssal_maw' && room.waveIndex === def.waves.length - 1 && Boolean(def.stunCheck);
  if (isNyxorFinalWave && def.stunCheck) {
    room.stunCheck = {
      active: false,
      title: def.stunCheck.title,
      remainingSec: def.stunCheck.countdownSec,
      maxSec: def.stunCheck.countdownSec,
      stunProgress: 0,
      maxStun: getScaledBossStun(def, room.players.size),
    };
    room.stunCooldownSec = 7.0;
  } else {
    room.stunCheck = null;
    room.stunCooldownSec = 999;
  }
}

function spawnDungeonWaveEnemies(
  room: ServerRoom,
  node: CoopDungeonNodeDef,
  waveIdx: number
): void {
  const def = COOP_BOSS_MAP[room.bossId] ?? COOP_BOSSES[0];
  const diff = resolveCoopDifficulty(def, room.difficulty);
  const bossHpScale = room.dungeon?.bossHpScale ?? 1;
  const units = buildCoopDungeonWaveUnits(def, node, waveIdx, diff, room.players.size, bossHpScale);

  room.enemies = units.map((unit, idx) => ({
    uid: `${node.id}_w${waveIdx + 1}_e${idx}_${crypto.randomBytes(2).toString('hex')}`,
    name: unit.name,
    tier: unit.tier,
    archetype: unit.archetype,
    element: unit.element,
    hp: unit.maxHp,
    maxHp: unit.maxHp,
    shield: unit.maxShield,
    maxShield: unit.maxShield,
    shieldElement: unit.shieldElement,
    armor: unit.maxArmor,
    maxArmor: unit.maxArmor,
    atk: unit.atk,
    baseDef: unit.baseDef,
    attackIntervalSec: unit.attackIntervalSec,
    nextActionInSec: 1.5 + idx * 0.7,
    actionCycle: idx,
    stagger: 0,
    maxStagger: unit.isBossUnit ? 100 : 70,
    staggeredSec: 0,
    tauntTargetId: null,
    tauntSec: 0,
    telegraph: null,
    effects: [],
    isBossUnit: unit.isBossUnit,
    veilShieldTriggered: false,
  }));

  const lead = getLeadBossEnemy(room);
  for (const p of room.players.values()) {
    p.focusedEnemyUid = lead?.uid ?? null;
  }
  room.stunCheck = null;
  room.stunCooldownSec = 999;
}

function rollThreeRelicsForPlayer(ownedIds: string[]): CoopDungeonRelicDef[] {
  const unowned = COOP_DUNGEON_RELICS.filter((r) => !ownedIds.includes(r.id));
  const pool = unowned.length >= 3 ? [...unowned] : [...COOP_DUNGEON_RELICS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

function applyRelicToPlayer(room: ServerRoom, player: ServerPlayer, relic: CoopDungeonRelicDef): void {
  const syn = getSynergyTotals(room);
  const prevMax = player.maxHp;
  if (relic.atkPct) player.relicAtkPct += relic.atkPct;
  if (relic.defPct) player.relicDefPct += relic.defPct;
  if (relic.maxHpPct) {
    player.relicMaxHpPct += relic.maxHpPct;
    const nextMax = Math.round(
      player.baseMaxHp * (1 + syn.allHpPct / 100) * (1 + player.relicMaxHpPct / 100)
    );
    const delta = Math.max(0, nextMax - prevMax);
    player.maxHp = nextMax;
    player.shieldCap = Math.round(player.maxHp * getCoopShieldCapPct(player.role));
    if (delta > 0 && player.hp > 0) {
      player.hp = Math.min(player.maxHp, player.hp + delta);
    }
  }
  if (relic.critRate) player.relicCritRate += relic.critRate;
  if (relic.critDmg) player.relicCritDmg += relic.critDmg;
  if (relic.lightGainPct) player.relicLightGainPct += relic.lightGainPct;
  if (relic.bossDmgPct) player.relicBossDmgPct += relic.bossDmgPct;
  if (relic.postBattleHealPct) player.relicPostBattleHealPct += relic.postBattleHealPct;
}

function pickBestDungeonNodeId(room: ServerRoom): string | null {
  const dg = room.dungeon;
  if (!dg || dg.availableNodeIds.length === 0) return null;
  const counts = new Map<string, number>();
  for (const nid of dg.availableNodeIds) counts.set(nid, 0);
  for (const p of room.players.values()) {
    if (!p.connected) continue;
    const v = dg.nodeVotes[p.id];
    if (v && counts.has(v)) {
      counts.set(v, (counts.get(v) ?? 0) + 1);
    }
  }
  let bestId = dg.availableNodeIds[0];
  let bestScore = -1;
  const hostVote = dg.nodeVotes[room.hostId];
  for (const nid of dg.availableNodeIds) {
    const c = (counts.get(nid) ?? 0) + (hostVote === nid ? 0.5 : 0);
    if (c > bestScore) {
      bestScore = c;
      bestId = nid;
    }
  }
  return bestId;
}

function completeRelicPhaseIfReady(room: ServerRoom): void {
  if (!room.dungeon || room.status !== 'relic') return;
  for (const pid of Object.keys(room.dungeon.relicChoicesByPlayer)) {
    const p = room.players.get(pid);
    if (!p || !p.connected) {
      delete room.dungeon.relicChoicesByPlayer[pid];
    }
  }
  if (Object.keys(room.dungeon.relicChoicesByPlayer).length === 0) {
    room.status = 'map';
    room.dungeon.nodeVotes = {};
    room.dungeon.phaseDeadlineAt = Date.now() + COOP_DECISION_MS;
    pushEvent(room, 'All allies chose a Relic. Vote for the next path (10s)!', 'system', '#38BDF8');
  }
  broadcastRoom(room);
}

function enterDungeonNode(room: ServerRoom, nodeId: string): void {
  if (!room.dungeon) return;
  const dg = room.dungeon;
  if (!dg.availableNodeIds.includes(nodeId)) return;
  const node = dg.nodes.find((n) => n.id === nodeId);
  if (!node) return;

  const def = COOP_BOSS_MAP[room.bossId] ?? COOP_BOSSES[0];
  const syn = getSynergyTotals(room);

  dg.activeNodeId = node.id;
  dg.activeWaveIdx = 0;
  dg.nodeVotes = {};
  dg.phaseDeadlineAt = null;
  room.waveIndex = 0;
  room.enraged = false;
  room.enrageRemainingSec = def.enrageSec;
  room.dotAccum = 0;
  room.fxBursts = [];

  for (const p of room.players.values()) {
    p.effects = [];
    p.shield = 0;
    p.shieldSec = 0;
    p.guardSec = 0;
    p.interceptSec = 0;
    for (const sl of p.slots) {
      if (!sl.spec.isUltimate) sl.cdSec = 0;
    }
    if (p.hp <= 0) {
      p.hp = Math.max(1, Math.round(p.maxHp * 0.35));
    }
    if (node.healPctOnEnter && p.hp > 0) {
      p.hp = Math.min(p.maxHp, p.hp + Math.round((p.maxHp * node.healPctOnEnter) / 100));
    }
    if (node.lightBonusOnEnter && p.hp > 0) {
      addLight(p, node.lightBonusOnEnter, syn.allLightGainPct);
    }
  }

  spawnDungeonWaveEnemies(room, node, 0);
  room.status = 'active';
  room.lastActivityAt = Date.now();
  pushEvent(
    room,
    `Stage ${node.stageNum}/${dg.totalStages}: ${node.title}${
      node.healPctOnEnter ? ` (+${node.healPctOnEnter}% Party HP)` : ''
    }${node.lightBonusOnEnter ? ` (+${node.lightBonusOnEnter}% Light)` : ''}`,
    'system',
    '#22D3EE'
  );
  broadcastRoom(room);
}

function serializeRoom(room: ServerRoom, includeChat = true): CoopRoomSnapshot {
  const def = COOP_BOSS_MAP[room.bossId] ?? COOP_BOSSES[0];
  const diffScale = getCoopDifficultyScaling(def, room.difficulty);
  const dg = room.dungeon;
  const activeNode =
    dg && dg.activeNodeId ? dg.nodes.find((n) => n.id === dg.activeNodeId) ?? null : null;
  const waveDef = activeNode
    ? activeNode.waves[dg!.activeWaveIdx] ?? activeNode.waves[0]
    : def.waves[room.waveIndex] ?? def.waves[0];
  const waveIndexOut = dg ? (activeNode ? dg.activeWaveIdx : 0) : room.waveIndex;
  const totalWavesOut = dg ? (activeNode ? activeNode.waveCount : 1) : def.waves.length;
  const waveLabelOut = dg
    ? activeNode
      ? `Stage ${activeNode.stageNum}/${dg.totalStages} · ${activeNode.title} (${waveDef?.label ?? ''})`
      : `${def.title} · Stage ${dg.currentStageNum}/${dg.totalStages}`
    : waveDef?.label ?? def.title;

  const now = Date.now();
  room.fxBursts = room.fxBursts.filter((b) => now - b.ts <= 900).slice(-10);

  const players: CoopPlayerSnapshot[] = Array.from(room.players.values()).map((p) => ({
    id: p.id,
    displayName: p.displayName,
    heroClass: p.heroClass,
    heroGender: p.heroGender,
    ascendedClass: p.ascendedClass,
    role: p.role,
    outfitId: p.outfitId,
    level: p.level,
    combatPower: p.combatPower,
    ready: p.ready,
    isHost: p.id === room.hostId,
    connected: p.connected,
    alive: p.hp > 0,
    hp: Math.max(0, Math.round(p.hp)),
    maxHp: p.maxHp,
    shield: Math.max(0, Math.round(p.shield)),
    shieldCap: p.shieldCap,
    shieldSec: Number(p.shieldSec.toFixed(1)),
    lightGauge: Math.round(clamp(p.lightGauge, 0, 100)),
    threat: Math.round(p.threat),
    guardSec: Number(p.guardSec.toFixed(1)),
    guardCdSec: Number(p.guardCdSec.toFixed(1)),
    interceptSec: Number(p.interceptSec.toFixed(1)),
    tauntCdSec: Number(p.tauntCdSec.toFixed(1)),
    reviveCdSec: Number(p.reviveCdSec.toFixed(1)),
    focusedEnemyUid: p.focusedEnemyUid,
    tactic: p.tactic,
    skillIds: p.slots.map((sl) => sl.spec.id),
    skillCds: p.slots.map((sl) => Number(sl.cdSec.toFixed(1))),
    effects: p.effects.map((e) => ({ ...e, remainingSec: Number(e.remainingSec.toFixed(1)) })),
    stats: {
      damageDealt: Math.round(p.stats.damageDealt),
      healingDone: Math.round(p.stats.healingDone),
      damageBlocked: Math.round(p.stats.damageBlocked),
      synergiesTriggered: p.stats.synergiesTriggered,
    },
  }));

  const enemies: CoopRoomEnemySnapshot[] = room.enemies.map((e) => ({
    uid: e.uid,
    name: e.name,
    tier: e.tier,
    archetype: e.archetype,
    element: e.element,
    hp: Math.max(0, Math.round(e.hp)),
    maxHp: e.maxHp,
    shield: Math.max(0, Math.round(e.shield)),
    maxShield: e.maxShield,
    shieldElement: e.shieldElement,
    armor: Math.max(0, Math.round(e.armor)),
    maxArmor: e.maxArmor,
    stagger: Math.round(clamp(e.stagger, 0, e.maxStagger)),
    maxStagger: e.maxStagger,
    staggeredSec: Number(e.staggeredSec.toFixed(1)),
    tauntTargetId: e.tauntTargetId,
    tauntTargetName: e.tauntTargetId ? room.players.get(e.tauntTargetId)?.displayName ?? null : null,
    tauntSec: Number(e.tauntSec.toFixed(1)),
    telegraph: e.telegraph
      ? {
          ...e.telegraph,
          remainingSec: Number(Math.max(0, e.telegraph.remainingSec).toFixed(1)),
        }
      : null,
    effects: e.effects.map((eff) => ({ ...eff, remainingSec: Number(eff.remainingSec.toFixed(1)) })),
    isBossUnit: e.isBossUnit,
  }));

  const lead = getLeadBossEnemy(room);
  const boss: CoopBossSnapshot | null =
    room.status === 'active' && lead
      ? {
          id: def.id,
          difficulty: diffScale.difficulty,
          name: lead.name,
          title: def.title,
          element: lead.element,
          archetype: lead.archetype,
          tier: lead.tier,
          level: diffScale.level,
          hp: Math.max(0, Math.round(lead.hp)),
          maxHp: lead.maxHp,
          shield: Math.max(0, Math.round(lead.shield)),
          maxShield: lead.maxShield,
          armor: Math.max(0, Math.round(lead.armor)),
          maxArmor: lead.maxArmor,
          stagger: Math.round(clamp(lead.stagger, 0, lead.maxStagger)),
          maxStagger: lead.maxStagger,
          staggeredSec: Number(lead.staggeredSec.toFixed(1)),
          tauntTargetId: lead.tauntTargetId,
          tauntTargetName: lead.tauntTargetId
            ? room.players.get(lead.tauntTargetId)?.displayName ?? null
            : null,
          tauntSec: Number(lead.tauntSec.toFixed(1)),
          enraged: room.enraged,
          enrageRemainingSec: Math.max(0, Math.round(room.enrageRemainingSec)),
          telegraph: lead.telegraph
            ? {
                ...lead.telegraph,
                remainingSec: Number(Math.max(0, lead.telegraph.remainingSec).toFixed(1)),
              }
            : null,
          effects: lead.effects.map((e) => ({
            ...e,
            remainingSec: Number(e.remainingSec.toFixed(1)),
          })),
        }
      : null;

  const dungeonSnap: CoopDungeonStateSnapshot | null = dg
    ? {
        totalStages: dg.totalStages,
        currentStageNum: dg.currentStageNum,
        maxClearedStageNum: dg.maxClearedStageNum,
        nodes: dg.nodes.map(({ waves: _w, ...rest }) => rest),
        clearedNodeIds: dg.clearedNodeIds,
        availableNodeIds: dg.availableNodeIds,
        activeNodeId: dg.activeNodeId,
        nodeVotes: dg.nodeVotes,
        bossHpScale: Number(dg.bossHpScale.toFixed(2)),
        highRiskClears: dg.highRiskClears,
        routeBonusGold: dg.routeBonusGold,
        routeBonusEssence: dg.routeBonusEssence,
        routeBonusShards: dg.routeBonusShards,
        relicChoicesByPlayer: dg.relicChoicesByPlayer,
        pickedRelicIdsByPlayer: dg.pickedRelicIdsByPlayer,
        phaseDeadlineAt: dg.phaseDeadlineAt,
        revivesCount: dg.revivesCount,
        rankBreakdown: evaluateCoopDungeonRank(
          room.bossId,
          diffScale.difficulty,
          Math.max(1, dg.maxClearedStageNum)
        ),
      }
    : null;

  return {
    code: room.code,
    hostId: room.hostId,
    isPublic: room.isPublic,
    status: room.status,
    bossId: room.bossId,
    difficulty: diffScale.difficulty,
    speedMult: COOP_SPEED_MULT,
    waveIndex: waveIndexOut,
    totalWaves: totalWavesOut,
    waveLabel: waveLabelOut,
    elapsedSec: Number(room.elapsedSec.toFixed(1)),
    enrageRemainingSec: Math.max(0, Math.round(room.enrageRemainingSec)),
    enraged: room.enraged,
    clearId: room.clearId,
    dungeon: dungeonSnap,
    players,
    enemies,
    boss,
    stunCheck: room.stunCheck
      ? {
          ...room.stunCheck,
          remainingSec: Number(Math.max(0, room.stunCheck.remainingSec).toFixed(1)),
          stunProgress: Math.round(room.stunCheck.stunProgress),
        }
      : null,
    fxBursts: room.fxBursts,
    activeSynergies: room.activeSynergies,
    recentEvents: room.recentEvents.slice(-20),
    ...(includeChat ? { chat: room.chat.slice(-40) } : {}),
  };
}

export function broadcastRoom(room: ServerRoom, includeChat = room.status !== 'active'): void {
  const snap = serializeRoom(room, includeChat);
  const raw = JSON.stringify({ type: 'room:state', room: snap } satisfies ServerToClientMessage);
  for (const p of room.players.values()) {
    if (!p.ws || p.ws.readyState !== WebSocket.OPEN) continue;
    try {
      p.ws.send(raw);
    } catch {
      // Socket closed mid-send
    }
  }
  room.dirty = false;
}

export function getPublicRoomList(): CoopPublicRoomSummary[] {
  const list: CoopPublicRoomSummary[] = [];
  for (const room of rooms.values()) {
    if (!room.isPublic || room.players.size === 0) continue;
    if (room.status !== 'lobby') continue;
    if (room.players.size >= MAX_PLAYERS) continue;
    const host = room.players.get(room.hostId);
    const def = COOP_BOSS_MAP[room.bossId] ?? COOP_BOSSES[0];
    list.push({
      code: room.code,
      hostName: host?.displayName ?? 'Host',
      bossId: room.bossId,
      difficulty: resolveCoopDifficulty(def, room.difficulty),
      playerCount: room.players.size,
      maxPlayers: MAX_PLAYERS,
      status: room.status,
      roles: Array.from(room.players.values()).map((p) => p.role),
    });
  }
  return list.slice(0, 20);
}

export function broadcastPublicRoomList(): void {
  const list = getPublicRoomList();
  for (const meta of sockets) {
    if (!meta.roomCode) {
      send(meta.ws, { type: 'room:list:update', rooms: list });
    }
  }
}

function getAlivePlayers(room: ServerRoom): ServerPlayer[] {
  return Array.from(room.players.values()).filter((p) => p.hp > 0);
}

function selectEnemyTarget(room: ServerRoom, enemy: ServerEnemy): ServerPlayer | null {
  const alive = getAlivePlayers(room);
  if (alive.length === 0) return null;
  if (enemy.tauntTargetId && enemy.tauntSec > 0) {
    const taunter = room.players.get(enemy.tauntTargetId);
    if (taunter && taunter.hp > 0) return taunter;
  }
  alive.sort((a, b) => b.threat - a.threat);
  return alive[0];
}

function addLight(player: ServerPlayer, amount: number, synLightPct: number): void {
  if (player.hp <= 0) return;
  const mult = 1 + (player.lightGainBonus + player.relicLightGainPct + synLightPct) / 100;
  player.lightGauge = clamp(player.lightGauge + amount * mult, 0, 100);
}

function advanceNyxorStunCheck(room: ServerRoom, actor: ServerPlayer | null, amount: number): void {
  if (!room.stunCheck || !room.stunCheck.active || amount <= 0) return;
  const roleBoost = actor?.role === 'assassin' ? 1.25 : 1.0;
  room.stunCheck.stunProgress = Math.min(
    room.stunCheck.maxStun,
    room.stunCheck.stunProgress + amount * roleBoost
  );
  if (room.stunCheck.stunProgress >= room.stunCheck.maxStun) {
    const title = room.stunCheck.title;
    const def = COOP_BOSS_MAP[room.bossId] ?? COOP_BOSSES[0];
    room.stunCheck.active = false;
    room.stunCheck.stunProgress = 0;
    room.stunCooldownSec = def.stunCheck?.cooldownSec ?? 11;
    const lead = getLeadBossEnemy(room);
    let backlash = 0;
    if (lead) {
      backlash = Math.max(25, Math.round(lead.maxHp * 0.05));
      lead.hp = Math.max(0, lead.hp - backlash);
      lead.staggeredSec = Math.max(lead.staggeredSec, 4.0);
      lead.telegraph = null;
      lead.nextActionInSec = Math.max(lead.nextActionInSec, 2.5);
    }
    const syn = getSynergyTotals(room);
    for (const ally of getAlivePlayers(room)) {
      addLight(ally, 20, syn.allLightGainPct);
    }
    if (actor) {
      actor.stats.synergiesTriggered += 1;
      actor.stats.damageDealt += backlash;
    }
    pushFxBurst(room, {
      sourceType: 'player',
      sourceId: actor?.id ?? 'party',
      targetType: 'enemy',
      targetId: lead?.uid,
      text: backlash > 0 ? `STUN BREAK! -${backlash.toLocaleString()}` : 'STUN BREAK!',
      kind: 'stun_break',
      element: 'Light',
      color: '#FACC15',
    });
    pushEvent(
      room,
      `INTERRUPTED! ${actor ? `${actor.displayName} & party` : 'Party'} shattered ${title}! (-${backlash.toLocaleString()} HP, +20% Light)`,
      'synergy',
      '#FACC15'
    );
  }
}

function applyDamageToPlayer(
  room: ServerRoom,
  target: ServerPlayer,
  rawIncoming: number,
  allowIntercept: boolean,
  sourceEnemy?: ServerEnemy
): number {
  if (target.hp <= 0) return 0;
  const syn = getSynergyTotals(room);
  let incoming = rawIncoming;

  if (allowIntercept && target.role !== 'knight') {
    const knight = getAlivePlayers(room).find(
      (p) => p.role === 'knight' && p.id !== target.id && (p.interceptSec > 0 || syn.interceptPct > 0)
    );
    if (knight) {
      const share = Math.max(knight.interceptSec > 0 ? 0.35 : 0, syn.interceptPct / 100);
      if (share > 0) {
        const redirected = incoming * share;
        incoming -= redirected;
        applyDamageToPlayer(room, knight, redirected * 0.72, false, sourceEnemy);
        knight.stats.synergiesTriggered += 1;
      }
    }
  }

  const aegis = target.effects.find((e) => e.id === 'aegis');
  const aegisMult = aegis ? 1 - Math.min(30, aegis.value) / 100 : 1;
  const guardMult = target.guardSec > 0 ? 0.5 : 1;
  const drMult = (1 - (target.role === 'sorcerer' ? 0 : Math.min(35, target.dmgRed)) / 100) * aegisMult;
  const armorBreak = target.effects.find((e) => e.id === 'armor_break');
  const effDef =
    target.def *
    (1 + target.relicDefPct / 100) *
    (armorBreak ? 1 - Math.min(30, armorBreak.value) / 100 : 1);
  const mit = Math.max(0.22, incoming / (incoming + effDef * 0.78));
  let dmg = Math.max(4, incoming * mit * guardMult * drMult * (0.94 + Math.random() * 0.12));

  if (target.shield > 0) {
    const absorbed = Math.min(target.shield, dmg);
    target.shield -= absorbed;
    target.stats.damageBlocked += absorbed;
    dmg -= absorbed;
    if (target.shield <= 0.5) {
      target.shield = 0;
      target.shieldSec = 0;
    }
  }
  if (guardMult < 1 || drMult < 0.99) {
    target.stats.damageBlocked += Math.max(0, incoming * mit - dmg);
  }

  const hpLoss = Math.round(dmg);
  target.hp = Math.max(0, target.hp - hpLoss);
  addLight(target, 6, syn.allLightGainPct);

  pushFxBurst(room, {
    sourceType: 'enemy',
    sourceId: sourceEnemy?.uid ?? 'boss',
    targetType: 'player',
    targetId: target.id,
    text: target.guardSec > 0 ? `-${hpLoss.toLocaleString()} GUARD` : `-${hpLoss.toLocaleString()}`,
    kind: 'boss_hit',
    element: sourceEnemy?.element ?? 'Chaos',
    color: '#FB7185',
  });

  if (target.hp === 0) {
    target.shield = 0;
    target.shieldSec = 0;
    target.effects = [];
    target.threat = 0;
    pushEvent(room, `${target.displayName} fell in battle!`, 'boss', '#FB7185');
  }
  return hpLoss;
}

function dealHitToEnemy(
  room: ServerRoom,
  attacker: ServerPlayer,
  enemy: ServerEnemy,
  perMult: number,
  perFlat: number,
  perDefPct: number,
  isSkill: boolean,
  element: CoopElement,
  bonusVsStaggeredPct = 0
): { dmg: number; isCrit: boolean } {
  if (enemy.hp <= 0) return { dmg: 0, isCrit: false };
  const syn = getSynergyTotals(room);

  const frenzy = attacker.effects.find((e) => e.id === 'frenzy');
  const weaken = attacker.effects.find((e) => e.id === 'weaken');
  const atkMult =
    (1 + attacker.relicAtkPct / 100) *
    (frenzy && attacker.role !== 'sorcerer' ? 1 + frenzy.value / 100 : 1) *
    (weaken ? 1 - Math.min(25, weaken.value) / 100 : 1);
  const skillMult = isSkill ? 1 + attacker.skillDmgBonus / 100 : 1;
  const defBonus = perDefPct > 0 ? (attacker.def * (1 + attacker.relicDefPct / 100) * perDefPct) / 100 : 0;
  const baseRaw = (perFlat + defBonus + attacker.atk * atkMult * perMult) * skillMult;

  const hasArmorBreak = enemy.effects.find((e) => e.id === 'armor_break');
  const hasChained = enemy.effects.find((e) => e.id === 'chained');
  const hasMarked = enemy.effects.find((e) => e.id === 'marked');
  const debuffDefMult =
    (hasChained ? 0.84 : 1) *
    (hasArmorBreak ? 1 - Math.min(35, hasArmorBreak.value) / 100 : 1);
  const effDef = Math.max(0, enemy.baseDef * debuffDefMult * (1 - attacker.defPen / 100));
  const defMit = Math.max(0.12, baseRaw / (baseRaw + effDef * 1.65));

  const isCrit = Math.random() * 100 < attacker.critRate + attacker.relicCritRate;
  const critMult = isCrit ? (attacker.critDmg + attacker.relicCritDmg) / 100 : 1;
  const elMult = getElementMult(element, enemy.element);
  const markMult = hasMarked ? 1 + Math.min(30, hasMarked.value) / 100 : 1;
  const armorMit = enemy.armor > 0 ? 0.62 : 1.0;
  const shieldResMult =
    enemy.shield > 0 && enemy.shieldElement && enemy.shieldElement === element ? 0.55 : 1.0;
  const stagMult =
    enemy.staggeredSec > 0 ? 1.35 * (1 + bonusVsStaggeredPct / 100) : 1;
  const shadowFlameMult =
    syn.debuffedDmgPct > 0 && (hasMarked || hasArmorBreak)
      ? 1 + syn.debuffedDmgPct / 100
      : 1;
  const quartetMult = 1 + syn.allDmgPct / 100;
  const isBossTarget =
    enemy.isBossUnit || enemy.tier === 'miniboss' || enemy.tier === 'boss' || enemy.tier === 'overlord';
  const bossRelicMult =
    isBossTarget && attacker.relicBossDmgPct > 0 ? 1 + attacker.relicBossDmgPct / 100 : 1;

  let rem = Math.max(
    4,
    Math.round(
      baseRaw *
        defMit *
        critMult *
        elMult *
        markMult *
        armorMit *
        shieldResMult *
        stagMult *
        shadowFlameMult *
        quartetMult *
        bossRelicMult *
        (0.95 + Math.random() * 0.1)
    )
  );
  const totalDealt = rem;

  if (enemy.shield > 0) {
    const abs = Math.min(enemy.shield, rem);
    enemy.shield = Math.max(0, enemy.shield - abs);
    rem -= abs;
    if (enemy.shield === 0) {
      pushEvent(room, `${attacker.displayName} shattered ${enemy.name}'s Barrier!`, 'synergy', '#38BDF8');
    }
  }
  if (rem > 0 && enemy.armor > 0) {
    const abs = Math.min(enemy.armor, rem);
    enemy.armor = Math.max(0, enemy.armor - abs);
    rem -= abs;
    if (enemy.armor === 0) {
      pushEvent(room, `${attacker.displayName} cracked ${enemy.name}'s Armor!`, 'synergy', '#FBBF24');
    }
  }
  if (rem > 0) {
    enemy.hp = Math.max(0, enemy.hp - rem);
  }

  attacker.stats.damageDealt += totalDealt;

  // Nyxor Veil Rift Shield at 45% HP
  const def = COOP_BOSS_MAP[room.bossId];
  if (
    def?.category === 'abyssal_maw' &&
    enemy.isBossUnit &&
    !enemy.veilShieldTriggered &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.maxHp * 0.45
  ) {
    enemy.veilShieldTriggered = true;
    enemy.maxShield = Math.max(enemy.maxShield, Math.round(enemy.maxHp * 0.24));
    enemy.shield = Math.round(enemy.maxShield * 0.9);
    enemy.shieldElement = 'Light';
    pushEvent(
      room,
      `${enemy.name} erected a Veil Rift Barrier at 45% HP! Break it with Light or heavy bursts!`,
      'boss',
      '#E879F9'
    );
  }

  return { dmg: totalDealt, isCrit };
}

function addEnemyStagger(room: ServerRoom, attacker: ServerPlayer, enemy: ServerEnemy, amount: number): void {
  if (enemy.hp <= 0 || enemy.staggeredSec > 0 || amount <= 0) return;
  const syn = getSynergyTotals(room);
  const roleMult = attacker.role === 'assassin' ? 1.25 : 1.0;
  enemy.stagger += amount * roleMult * (1 + syn.allStaggerPct / 100);
  if (enemy.stagger >= enemy.maxStagger) {
    enemy.stagger = 0;
    enemy.staggeredSec = attacker.role === 'assassin' ? 5.5 : 4.5;
    enemy.telegraph = null;
    enemy.nextActionInSec = Math.max(enemy.nextActionInSec, 2.0);
    attacker.stats.synergiesTriggered += 1;
    pushFxBurst(room, {
      sourceType: 'player',
      sourceId: attacker.id,
      targetType: 'enemy',
      targetId: enemy.uid,
      text: 'STAGGERED!',
      kind: 'stagger',
      element: 'Light',
      color: '#FACC15',
    });
    pushEvent(
      room,
      `${attacker.displayName} STAGGERED ${enemy.name}! (+35% party DMG for ${enemy.staggeredSec.toFixed(1)}s)`,
      'synergy',
      '#FACC15'
    );
    if (enemy.isBossUnit) {
      advanceNyxorStunCheck(room, attacker, room.stunCheck?.maxStun ?? 100);
    }
  }
}

function checkCombatEnd(room: ServerRoom): void {
  if (room.status !== 'active') return;
  const def = COOP_BOSS_MAP[room.bossId] ?? COOP_BOSSES[0];

  if (getAlivePlayers(room).length === 0) {
    room.status = 'defeat';
    if (room.stunCheck) room.stunCheck.active = false;
    for (const e of room.enemies) e.telegraph = null;
    pushEvent(room, `Party wiped at ${room.elapsedSec.toFixed(1)}s.`, 'boss', '#EF4444');
    broadcastRoom(room);
    return;
  }

  if (getAliveEnemies(room).length === 0) {
    if (room.dungeon) {
      const dg = room.dungeon;
      const activeNode = dg.activeNodeId
        ? dg.nodes.find((n) => n.id === dg.activeNodeId) ?? null
        : null;
      if (activeNode && dg.activeWaveIdx + 1 < activeNode.waves.length) {
        dg.activeWaveIdx += 1;
        room.waveIndex = dg.activeWaveIdx;
        const syn = getSynergyTotals(room);
        for (const p of getAlivePlayers(room)) {
          const heal = Math.round(p.maxHp * 0.22);
          p.hp = Math.min(p.maxHp, p.hp + heal);
          p.effects = p.effects.filter((e) => e.kind !== 'debuff');
          addLight(p, 12, syn.allLightGainPct);
        }
        spawnDungeonWaveEnemies(room, activeNode, dg.activeWaveIdx);
        const nextWave = activeNode.waves[dg.activeWaveIdx];
        pushEvent(
          room,
          `Stage ${activeNode.stageNum} · Wave ${dg.activeWaveIdx + 1}/${activeNode.waves.length}: ${nextWave.label} (+22% HP)`,
          'system',
          '#38BDF8'
        );
        broadcastRoom(room);
        return;
      }

      if (activeNode) {
        for (const p of room.players.values()) {
          p.effects = p.effects.filter((e) => e.kind !== 'debuff');
          if (p.hp <= 0) {
            p.hp = Math.max(1, Math.round(p.maxHp * 0.3));
            dg.revivesCount += 1;
          } else if (p.relicPostBattleHealPct > 0) {
            const postHeal = Math.round((p.maxHp * p.relicPostBattleHealPct) / 100);
            p.hp = Math.min(p.maxHp, p.hp + postHeal);
          }
        }
        dg.clearedNodeIds.push(activeNode.id);
        dg.maxClearedStageNum = Math.max(dg.maxClearedStageNum, activeNode.stageNum);
        dg.routeBonusGold += activeNode.bonusGold;
        dg.routeBonusEssence += activeNode.bonusEssence;
        dg.routeBonusShards += activeNode.bonusShards;
        if (activeNode.riskLabel === 'High Risk') {
          dg.highRiskClears += 1;
        }
        if (activeNode.recommendedBossDebuffPct) {
          dg.bossHpScale = Math.max(0.75, dg.bossHpScale - activeNode.recommendedBossDebuffPct / 100);
        }
        dg.availableNodeIds = [...activeNode.nextNodeIds];
        dg.activeNodeId = null;
        dg.activeWaveIdx = 0;
        dg.nodeVotes = {};
        room.enemies = [];

        if (activeNode.stageNum >= dg.totalStages) {
          dg.phaseDeadlineAt = null;
          room.status = 'victory';
          room.clearId = `clr_${crypto.randomBytes(6).toString('hex')}`;
          pushEvent(
            room,
            `VICTORY! ${def.title} full clear in ${room.elapsedSec.toFixed(1)}s!`,
            'system',
            '#B9D86A'
          );
          broadcastRoom(room);
          return;
        }

        dg.currentStageNum = Math.min(dg.totalStages, activeNode.stageNum + 1);
        if (activeNode.offersRelicChoice) {
          dg.relicChoicesByPlayer = {};
          for (const p of room.players.values()) {
            if (!p.connected) continue;
            const owned = dg.pickedRelicIdsByPlayer[p.id] ?? [];
            dg.relicChoicesByPlayer[p.id] = rollThreeRelicsForPlayer(owned);
          }
          if (Object.keys(dg.relicChoicesByPlayer).length > 0) {
            room.status = 'relic';
            dg.phaseDeadlineAt = Date.now() + COOP_DECISION_MS;
            pushEvent(
              room,
              `Cleared ${activeNode.title}! Each hero choose 1 Relic Boon (10s).`,
              'synergy',
              '#22D3EE'
            );
            broadcastRoom(room);
            return;
          }
        }

        room.status = 'map';
        dg.phaseDeadlineAt = Date.now() + COOP_DECISION_MS;
        pushEvent(
          room,
          `Cleared ${activeNode.title}! Vote on the next path (10s · Stage ${dg.currentStageNum}/${dg.totalStages}).`,
          'system',
          '#34D399'
        );
        broadcastRoom(room);
        return;
      }
    }

    if (room.waveIndex + 1 < def.waves.length) {
      room.waveIndex += 1;
      for (const p of getAlivePlayers(room)) {
        const heal = Math.round(p.maxHp * 0.22);
        p.hp = Math.min(p.maxHp, p.hp + heal);
        p.effects = p.effects.filter((e) => e.kind !== 'debuff');
        addLight(p, 12, 0);
      }
      spawnWaveEnemies(room);
      const nextWave = def.waves[room.waveIndex];
      pushEvent(
        room,
        `Wave ${room.waveIndex + 1}/${def.waves.length}: ${nextWave.label} (+22% squad HP recovered)`,
        'system',
        '#38BDF8'
      );
      broadcastRoom(room);
      return;
    }

    room.status = 'victory';
    if (room.stunCheck) room.stunCheck.active = false;
    room.clearId = `clr_${crypto.randomBytes(6).toString('hex')}`;
    pushEvent(
      room,
      `VICTORY! ${def.title} cleared in ${room.elapsedSec.toFixed(1)}s!`,
      'system',
      '#B9D86A'
    );
    broadcastRoom(room);
  }
}

function startRaid(room: ServerRoom): void {
  if (
    room.status === 'active' ||
    room.status === 'map' ||
    room.status === 'relic' ||
    room.players.size === 0
  ) {
    return;
  }
  const def = COOP_BOSS_MAP[room.bossId] ?? COOP_BOSSES[0];
  recomputeRoomSynergies(room);
  const syn = getSynergyTotals(room);

  for (const p of room.players.values()) {
    p.relicAtkPct = 0;
    p.relicDefPct = 0;
    p.relicMaxHpPct = 0;
    p.relicCritRate = 0;
    p.relicCritDmg = 0;
    p.relicLightGainPct = 0;
    p.relicBossDmgPct = 0;
    p.relicPostBattleHealPct = 0;
    p.maxHp = Math.round(p.baseMaxHp * (1 + syn.allHpPct / 100));
    p.hp = p.maxHp;
    p.shield = 0;
    p.shieldCap = Math.round(p.maxHp * getCoopShieldCapPct(p.role));
    p.shieldSec = 0;
    p.lightGauge = def.category === 'gear_dungeon' ? 0 : 30;
    p.threat = p.role === 'knight' ? 600 : p.role === 'swordsman' ? 200 : 0;
    p.guardSec = 0;
    p.guardCdSec = 0;
    p.interceptSec = 0;
    p.tauntCdSec = 0;
    p.reviveCdSec = 0;
    p.autoAttackAccum = 0;
    p.effects = [];
    p.stats = { damageDealt: 0, healingDone: 0, damageBlocked: 0, synergiesTriggered: 0 };
    for (const sl of p.slots) sl.cdSec = 0;
  }

  room.waveIndex = 0;
  room.elapsedSec = 0;
  room.enraged = false;
  room.enrageRemainingSec = def.enrageSec;
  room.dotAccum = 0;
  room.clearId = null;
  room.fxBursts = [];
  room.recentEvents = [];

  if (def.category === 'gear_dungeon') {
    const nodes = buildCoopDungeonNodes(room.bossId, room.difficulty);
    room.dungeon = {
      totalStages: def.totalStages ?? 8,
      currentStageNum: 1,
      maxClearedStageNum: 0,
      nodes,
      clearedNodeIds: [],
      availableNodeIds: ['n1_entry'],
      activeNodeId: null,
      activeWaveIdx: 0,
      nodeVotes: {},
      bossHpScale: 1,
      highRiskClears: 0,
      routeBonusGold: 0,
      routeBonusEssence: 0,
      routeBonusShards: 0,
      relicChoicesByPlayer: {},
      pickedRelicIdsByPlayer: {},
      phaseDeadlineAt: Date.now() + COOP_DECISION_MS,
      revivesCount: 0,
    };
    room.enemies = [];
    room.stunCheck = null;
    room.status = 'map';
    pushEvent(
      room,
      `Dungeon expedition started: ${def.title}! Auto-Grind 3× active — vote within 10s!`,
      'system',
      '#B9D86A'
    );
  } else {
    room.dungeon = null;
    room.status = 'active';
    spawnWaveEnemies(room);
    pushEvent(room, `Expedition started: ${def.title}!`, 'system', '#B9D86A');
  }

  if (room.activeSynergies.length > 0) {
    pushEvent(
      room,
      `Synergies active: ${room.activeSynergies.map((b) => b.name).join(', ')}`,
      'synergy',
      '#34D399'
    );
  }
  broadcastRoom(room, true);
  broadcastPublicRoomList();
}

function handleSkillCast(
  room: ServerRoom,
  player: ServerPlayer,
  skillIndex: number,
  bypassRateLimit = false
): void {
  if (room.status !== 'active' || player.hp <= 0) return;
  const aliveEnemies = getAliveEnemies(room);
  if (aliveEnemies.length === 0) return;

  const now = Date.now();
  if (!bypassRateLimit && now - player.lastCastAt < 180) return;
  player.lastCastAt = now;

  const slot = player.slots[skillIndex];
  if (!slot) return;
  const spec = slot.spec;
  if (slot.cdSec > 0.05) return;
  if (spec.isUltimate && player.lightGauge < 100) return;

  const isPureShield = spec.hits === 0 && (spec.shieldPercent ?? 0) > 0 && (spec.healPercent ?? 0) === 0;
  if (isPureShield && (player.shieldCap <= 0 || player.shield >= Math.round(player.shieldCap * COOP_SHIELD_LOCK_RATIO))) {
    return;
  }

  const syn = getSynergyTotals(room);
  const mult = getCoopSkillMult(slot.level, slot.rarity, slot.stars);
  const healMult = 1 + (mult - 1) * 0.27;
  const shieldMult = 1 + (mult - 1) * 0.18;

  slot.cdSec = spec.cooldownSec;
  if (spec.isUltimate) {
    player.lightGauge = 0;
  } else {
    addLight(player, 14 + (spec.lightGain ?? 0), syn.allLightGainPct);
  }

  const targetEnemy = resolvePlayerTargetEnemy(room, player);
  if (!targetEnemy) return;

  // Offensive damage
  let totalDmg = 0;
  let anyCrit = false;
  if (spec.hits > 0 && (spec.atkPercent > 0 || spec.flatAtk > 0)) {
    const perMult = ((spec.atkPercent * mult) / 100) / spec.hits;
    const perFlat = (spec.flatAtk * mult) / spec.hits;
    const perDefPct = (spec.bonusFromDefPct ?? 0) / spec.hits;

    for (let h = 0; h < spec.hits; h++) {
      const hitRes = dealHitToEnemy(
        room,
        player,
        targetEnemy,
        perMult,
        perFlat,
        perDefPct,
        true,
        spec.element,
        spec.bonusVsStaggeredPct ?? 0
      );
      totalDmg += hitRes.dmg;
      if (hitRes.isCrit) anyCrit = true;
    }

    // Cleave other living enemies on Ultimates or multi-hit skills (3+ hits)
    if (spec.isUltimate || spec.hits >= 3) {
      for (const other of aliveEnemies) {
        if (other.uid === targetEnemy.uid || other.hp <= 0) continue;
        const cleaveMult = spec.isUltimate ? 0.55 : 0.35;
        const cl = dealHitToEnemy(
          room,
          player,
          other,
          ((spec.atkPercent * mult) / 100) * cleaveMult,
          spec.flatAtk * mult * cleaveMult,
          (spec.bonusFromDefPct ?? 0) * cleaveMult,
          true,
          spec.element,
          spec.bonusVsStaggeredPct ?? 0
        );
        totalDmg += cl.dmg;
        if (cl.dmg > 0) {
          pushFxBurst(room, {
            sourceType: 'player',
            sourceId: player.id,
            targetType: 'enemy',
            targetId: other.uid,
            text: cl.dmg.toLocaleString(),
            kind: cl.isCrit ? 'crit' : 'damage',
            element: spec.element,
            color: cl.isCrit ? '#FBBF24' : '#E2E8F0',
          });
        }
      }
    }

    // Resonance Detonation: Sorcerer / Mage hits enemy carrying ally debuff
    if (
      (player.role === 'sorcerer' || player.role === 'mage') &&
      targetEnemy.hp > 0 &&
      targetEnemy.effects.some((e) =>
        e.id === 'chained' || e.id === 'marked' || e.id === 'armor_break' || e.id === 'poison'
      )
    ) {
      const bonus = Math.round(totalDmg * 0.22);
      targetEnemy.hp = Math.max(0, targetEnemy.hp - bonus);
      player.stats.damageDealt += bonus;
      player.stats.synergiesTriggered += 1;
      totalDmg += bonus;
      for (const ally of getAlivePlayers(room)) {
        addLight(ally, 6, syn.allLightGainPct);
      }
      pushEvent(
        room,
        `Resonance Detonation! ${player.displayName} +${bonus.toLocaleString()} DMG & +6% squad Light`,
        'synergy',
        '#A78BFA'
      );
    }

    player.threat += totalDmg * (spec.threatMult ?? 1.0);
    addEnemyStagger(room, player, targetEnemy, spec.stagger);

    if (room.stunCheck?.active) {
      const stunAmt = spec.isUltimate
        ? 38
        : 14 + Math.min(8, spec.hits * 2) + (spec.element === 'Light' ? 6 : 0);
      advanceNyxorStunCheck(room, player, stunAmt);
    }

    pushFxBurst(room, {
      sourceType: 'player',
      sourceId: player.id,
      targetType: 'enemy',
      targetId: targetEnemy.uid,
      text: anyCrit ? `${totalDmg.toLocaleString()}!` : totalDmg.toLocaleString(),
      kind: anyCrit ? 'crit' : 'damage',
      element: spec.element,
      color: anyCrit ? '#FBBF24' : '#E2E8F0',
      isUltimate: spec.isUltimate,
    });
  } else {
    player.threat += 400 * (spec.threatMult ?? 1.0);
    if (room.stunCheck?.active && (spec.tauntSec || spec.shieldPercent)) {
      advanceNyxorStunCheck(room, player, 10);
    }
  }

  // Enemy debuff
  if (spec.debuff && Math.random() <= spec.debuff.chance && targetEnemy.hp > 0) {
    const labelMap: Record<string, string> = {
      armor_break: 'Armor Break',
      marked: 'Marked',
      chained: 'Chained',
      weaken: 'Weaken',
      burn: 'Burn',
      poison: 'Poison',
      frozen: 'Frostbite',
    };
    upsertEffect(targetEnemy.effects, {
      id: spec.debuff.id,
      label: labelMap[spec.debuff.id] ?? spec.debuff.id,
      value: spec.debuff.value,
      remainingSec: spec.debuff.durationSec,
      kind: 'debuff',
      color: '#FB923C',
    });
  }

  // Shield
  if ((spec.shieldPercent ?? 0) > 0 && player.shieldCap > 0) {
    const gain = Math.min(
      player.shieldCap,
      Math.round(player.maxHp * ((spec.shieldPercent! * shieldMult) / 100))
    );
    player.shield = Math.max(player.shield, gain);
    player.shieldSec = COOP_SHIELD_DURATION_SEC;
    pushFxBurst(room, {
      sourceType: 'player',
      sourceId: player.id,
      targetType: 'player',
      targetId: player.id,
      text: `+${gain.toLocaleString()} SHIELD`,
      kind: 'shield',
      element: 'Earth',
      color: '#F59E0B',
    });
    pushEvent(room, `${player.displayName} raised ${gain.toLocaleString()} Shield`, 'shield', '#F59E0B');
  }

  // Taunt & Intercept (on all living enemies for Knight)
  if ((spec.tauntSec ?? 0) > 0) {
    const dur = spec.tauntSec! + (player.role === 'knight' ? syn.tauntBonusSec : 0);
    for (const en of getAliveEnemies(room)) {
      en.tauntTargetId = player.id;
      en.tauntSec = Math.max(en.tauntSec, dur);
    }
    player.threat += 1400;
  }
  if ((spec.interceptSec ?? 0) > 0) {
    const dur = spec.interceptSec! + (player.role === 'knight' ? syn.tauntBonusSec : 0);
    player.interceptSec = Math.max(player.interceptSec, dur);
  }

  // Healing
  if ((spec.healPercent ?? 0) > 0) {
    const targets = spec.partyHeal ? getAlivePlayers(room) : [player];
    let sumHeal = 0;
    for (const ally of targets) {
      const pct = (spec.healPercent! * healMult * (1 + syn.healReceivedPct / 100)) / 100;
      const amt = Math.round(ally.maxHp * pct);
      const before = ally.hp;
      ally.hp = Math.min(ally.maxHp, ally.hp + amt);
      const actual = ally.hp - before;
      sumHeal += actual > 0 ? actual : amt;
      pushFxBurst(room, {
        sourceType: 'player',
        sourceId: player.id,
        targetType: 'player',
        targetId: ally.id,
        text: `+${amt.toLocaleString()}`,
        kind: 'heal',
        element: 'Light',
        color: '#34D399',
        isUltimate: spec.isUltimate,
      });
      if (player.role === 'cleric' && syn.healLightBonus > 0) {
        addLight(ally, syn.healLightBonus, syn.allLightGainPct);
      }
    }
    player.stats.healingDone += sumHeal;
    pushEvent(
      room,
      `${player.displayName} healed ${spec.partyHeal ? 'party' : 'self'} (+${sumHeal.toLocaleString()})`,
      'heal',
      '#34D399'
    );
  }

  // Cleanse
  if ((spec.cleanseCount ?? 0) > 0) {
    const targets = spec.partyCleanse ? getAlivePlayers(room) : [player];
    for (const ally of targets) {
      let rem = spec.cleanseCount!;
      ally.effects = ally.effects.filter((e) => {
        if (e.kind === 'debuff' && rem > 0) {
          rem -= 1;
          return false;
        }
        return true;
      });
    }
  }

  if (spec.partyRegen) {
    for (const ally of getAlivePlayers(room)) {
      upsertEffect(ally.effects, {
        id: 'regen',
        label: 'Regen',
        value: 3.5,
        remainingSec: 6.5,
        kind: 'buff',
        color: '#34D399',
      });
    }
  }
  if ((spec.partyLightGain ?? 0) > 0) {
    for (const ally of getAlivePlayers(room)) {
      addLight(ally, spec.partyLightGain!, syn.allLightGainPct);
    }
  }

  if (spec.selfBuff && player.role !== 'sorcerer' && !spec.partyRegen) {
    upsertEffect(player.effects, {
      id: spec.selfBuff.id,
      label: spec.selfBuff.id.charAt(0).toUpperCase() + spec.selfBuff.id.slice(1),
      value: spec.selfBuff.value,
      remainingSec: spec.selfBuff.durationSec,
      kind: 'buff',
      color: '#38BDF8',
    });
  }

  if (spec.reviveAlly) {
    const downed = Array.from(room.players.values()).find((p) => p.hp <= 0);
    if (downed) {
      downed.hp = Math.round(downed.maxHp * 0.45);
      downed.guardSec = 2.5;
      downed.effects = [];
      player.stats.synergiesTriggered += 1;
      pushEvent(
        room,
        `${player.displayName} REVIVED ${downed.displayName} with ${spec.name}!`,
        'synergy',
        '#34D399'
      );
    }
  }

  if ((spec.bonusCdrSec ?? 0) > 0) {
    player.slots.forEach((other, idx) => {
      if (idx === skillIndex || other.spec.isUltimate || (other.spec.bonusCdrSec ?? 0) > 0) return;
      if (other.cdSec <= 0) return;
      const floor = other.spec.cooldownSec * 0.55;
      other.cdSec = Math.max(floor, other.cdSec - spec.bonusCdrSec!);
    });
  }

  if (totalDmg > 0) {
    pushEvent(
      room,
      `${player.displayName} cast ${spec.name} for ${totalDmg.toLocaleString()}`,
      spec.isUltimate ? 'synergy' : 'damage',
      spec.isUltimate ? '#FACC15' : '#E2E8F0'
    );
  }

  room.lastActivityAt = now;
  room.dirty = true;
  checkCombatEnd(room);
}

function triggerPlayerBrace(room: ServerRoom, player: ServerPlayer): boolean {
  if (room.status !== 'active' || player.hp <= 0 || player.guardCdSec > 0) return false;
  player.guardSec = COOP_GUARD_DURATION_SEC;
  player.guardCdSec = COOP_GUARD_COOLDOWN_SEC;
  if (player.role === 'knight') player.threat += 350;
  if (room.stunCheck?.active) {
    advanceNyxorStunCheck(room, player, 12);
  }
  pushFxBurst(room, {
    sourceType: 'player',
    sourceId: player.id,
    targetType: 'player',
    targetId: player.id,
    text: 'BRACE!',
    kind: 'shield',
    element: 'Earth',
    color: '#38BDF8',
  });
  pushEvent(room, `${player.displayName} braced (-50% DMG for ${COOP_GUARD_DURATION_SEC}s)`, 'shield', '#38BDF8');
  return true;
}

function triggerPlayerTaunt(room: ServerRoom, player: ServerPlayer): boolean {
  if (
    room.status !== 'active' ||
    player.hp <= 0 ||
    (player.role !== 'knight' && player.role !== 'swordsman') ||
    player.tauntCdSec > 0
  ) {
    return false;
  }
  const alive = getAliveEnemies(room);
  if (alive.length === 0) return false;
  const syn = getSynergyTotals(room);
  const dur = 5.0 + (player.role === 'knight' ? syn.tauntBonusSec : 0);
  for (const en of alive) {
    en.tauntTargetId = player.id;
    en.tauntSec = dur;
  }
  player.interceptSec = Math.max(player.interceptSec, dur);
  player.tauntCdSec = COOP_TAUNT_COOLDOWN_SEC;
  player.threat += 2400;
  if (room.stunCheck?.active) {
    advanceNyxorStunCheck(room, player, 10);
  }
  pushEvent(
    room,
    `${player.displayName} TAUNTED all enemies (${dur.toFixed(1)}s) & raised Intercept!`,
    'synergy',
    '#F59E0B'
  );
  return true;
}

function triggerPlayerRevive(room: ServerRoom, player: ServerPlayer, targetPlayerId: string): boolean {
  if (room.status !== 'active' || player.hp <= 0 || player.role !== 'cleric' || player.reviveCdSec > 0) {
    return false;
  }
  const target = room.players.get(targetPlayerId);
  if (!target || target.hp > 0) return false;
  target.hp = Math.round(target.maxHp * 0.4);
  target.guardSec = 2.5;
  target.effects = [];
  player.reviveCdSec = COOP_REVIVE_COOLDOWN_SEC;
  player.stats.synergiesTriggered += 1;
  pushFxBurst(room, {
    sourceType: 'player',
    sourceId: player.id,
    targetType: 'player',
    targetId: target.id,
    text: 'REVIVED!',
    kind: 'heal',
    element: 'Light',
    color: '#34D399',
  });
  pushEvent(room, `${player.displayName} revived ${target.displayName}!`, 'synergy', '#34D399');
  return true;
}

function runAutoPlayerAI(room: ServerRoom, p: ServerPlayer, def: CoopBossDef): void {
  if (room.status !== 'active' || p.hp <= 0 || !p.connected) return;
  const aliveEnemies = getAliveEnemies(room);
  if (aliveEnemies.length === 0) return;

  // 1. Cleric auto-revive downed allies
  if (p.role === 'cleric' && p.reviveCdSec <= 0) {
    const downed = Array.from(room.players.values()).find((ally) => ally.hp <= 0);
    if (downed) {
      triggerPlayerRevive(room, p, downed.id);
    }
  }

  // 2. Knight / Swordsman auto-taunt if lead boss or any enemy isn't taunted by us
  if ((p.role === 'knight' || p.role === 'swordsman') && p.tauntCdSec <= 0) {
    const needsTaunt = aliveEnemies.some((e) => e.tauntTargetId !== p.id || e.tauntSec <= 0.6);
    if (needsTaunt) {
      triggerPlayerTaunt(room, p);
    }
  }

  // 3. Smart Brace against lethal telegraphs or low HP
  if (p.guardCdSec <= 0 && p.guardSec <= 0) {
    const incomingDangerousTelegraph = aliveEnemies.some(
      (e) =>
        e.telegraph &&
        (e.telegraph.targetPlayerId === p.id || e.telegraph.targetName === 'ALL') &&
        (e.telegraph.kind !== 'strike' || p.tactic === 'defensive') &&
        e.telegraph.remainingSec <= (p.tactic === 'defensive' ? 2.2 : 1.5)
    );
    const lowHpThreshold = p.tactic === 'defensive' ? 0.68 : 0.42;
    if (incomingDangerousTelegraph || p.hp < p.maxHp * lowHpThreshold) {
      triggerPlayerBrace(room, p);
    }
  }

  // 4. Skill & Ultimate Rotation respecting AI Gambit tactic
  const alivePlayers = getAlivePlayers(room);
  const lowestAllyHpRatio = alivePlayers.reduce(
    (min, ally) => Math.min(min, ally.hp / Math.max(1, ally.maxHp)),
    1
  );
  const anyAllyDebuffed = alivePlayers.some((ally) => ally.effects.some((ef) => ef.kind === 'debuff'));

  const ultSlot = p.slots[3];
  if (ultSlot && ultSlot.cdSec <= 0.05 && p.lightGauge >= 100) {
    const saveUltForStun = p.tactic === 'save_ult' && Boolean(def.stunCheck) && !room.stunCheck?.active;
    const emergencyHealUlt =
      Boolean(ultSlot.spec.partyHeal || ultSlot.spec.reviveAlly) &&
      (lowestAllyHpRatio < 0.45 || room.players.size > alivePlayers.length);
    if (!saveUltForStun || emergencyHealUlt) {
      handleSkillCast(room, p, 3, true);
      if (room.status !== 'active') return;
    }
  }

  const healThreshold = p.tactic === 'defensive' ? 0.9 : 0.78;
  const targetEnemy = resolvePlayerTargetEnemy(room, p);

  // Priority A: Healing / Cleanse if needed
  for (const idx of [0, 1, 2] as const) {
    const slot = p.slots[idx];
    if (!slot || slot.cdSec > 0.05) continue;
    const spec = slot.spec;
    const isHealOrCleanse = (spec.healPercent ?? 0) > 0 || (spec.cleanseCount ?? 0) > 0;
    if (isHealOrCleanse && (lowestAllyHpRatio < healThreshold || anyAllyDebuffed)) {
      handleSkillCast(room, p, idx, true);
      return;
    }
  }

  // Priority B: Debuffs / Stagger / Shield / DPS
  for (const idx of [0, 1, 2] as const) {
    const slot = p.slots[idx];
    if (!slot || slot.cdSec > 0.05) continue;
    const spec = slot.spec;
    const isPureShield =
      spec.hits === 0 && (spec.shieldPercent ?? 0) > 0 && (spec.healPercent ?? 0) === 0;
    if (
      isPureShield &&
      (p.shieldCap <= 0 || p.shield >= Math.round(p.shieldCap * COOP_SHIELD_LOCK_RATIO))
    ) {
      continue;
    }
    const isPureSupport =
      spec.hits === 0 && ((spec.healPercent ?? 0) > 0 || (spec.cleanseCount ?? 0) > 0);
    if (isPureSupport && lowestAllyHpRatio >= 0.92 && !anyAllyDebuffed) {
      continue;
    }
    if (spec.debuff && targetEnemy && !targetEnemy.effects.some((e) => e.id === spec.debuff!.id)) {
      handleSkillCast(room, p, idx, true);
      return;
    }
  }

  for (const idx of [0, 1, 2] as const) {
    const slot = p.slots[idx];
    if (!slot || slot.cdSec > 0.05) continue;
    const spec = slot.spec;
    const isPureShield =
      spec.hits === 0 && (spec.shieldPercent ?? 0) > 0 && (spec.healPercent ?? 0) === 0;
    if (
      isPureShield &&
      (p.shieldCap <= 0 || p.shield >= Math.round(p.shieldCap * COOP_SHIELD_LOCK_RATIO))
    ) {
      continue;
    }
    const isPureSupport =
      spec.hits === 0 && ((spec.healPercent ?? 0) > 0 || (spec.cleanseCount ?? 0) > 0);
    if (isPureSupport && lowestAllyHpRatio >= 0.94 && !anyAllyDebuffed) {
      continue;
    }
    handleSkillCast(room, p, idx, true);
    return;
  }
}

export function tickRoom(room: ServerRoom, now: number): boolean {
  if (room.players.size === 0 && now - room.lastActivityAt > 30_000) return false;
  if (now - room.lastActivityAt > ROOM_IDLE_TTL_MS) return false;

  for (const [pid, p] of room.players.entries()) {
    if (!p.connected && p.disconnectedAt && now - p.disconnectedAt > DISCONNECT_GRACE_MS) {
      room.players.delete(pid);
      if (room.dungeon) {
        delete room.dungeon.nodeVotes[pid];
        delete room.dungeon.relicChoicesByPlayer[pid];
      }
      if (room.hostId === pid) {
        const next = room.players.keys().next().value;
        room.hostId = next ?? '';
      }
      recomputeRoomSynergies(room);
      if (room.status === 'relic') {
        completeRelicPhaseIfReady(room);
      }
      room.dirty = true;
    }
  }
  if (room.players.size === 0) return false;

  // Enforce 10-second Co-op Dungeon decision timer on node voting & relic selection
  if (room.dungeon && (room.status === 'map' || room.status === 'relic')) {
    const dg = room.dungeon;
    if (dg.phaseDeadlineAt && now >= dg.phaseDeadlineAt) {
      if (room.status === 'map') {
        const bestId = pickBestDungeonNodeId(room);
        if (bestId) {
          pushEvent(room, '10s selection timer expired — auto-entering path!', 'system', '#38BDF8');
          enterDungeonNode(room, bestId);
        } else {
          dg.phaseDeadlineAt = null;
        }
        return true;
      }
      if (room.status === 'relic') {
        for (const [pid, choices] of Object.entries(dg.relicChoicesByPlayer)) {
          const pl = room.players.get(pid);
          if (pl && choices.length > 0) {
            const picked = choices[0];
            applyRelicToPlayer(room, pl, picked);
            dg.pickedRelicIdsByPlayer[pid] = [
              ...(dg.pickedRelicIdsByPlayer[pid] ?? []),
              picked.id,
            ];
            pushEvent(
              room,
              `${pl.displayName} auto-claimed Relic: ${picked.name}`,
              'synergy',
              picked.color
            );
          }
          delete dg.relicChoicesByPlayer[pid];
        }
        completeRelicPhaseIfReady(room);
        return true;
      }
    }
    return true;
  }

  if (room.status !== 'active' || room.enemies.length === 0) return true;

  const def = COOP_BOSS_MAP[room.bossId] ?? COOP_BOSSES[0];
  const syn = getSynergyTotals(room);
  room.elapsedSec += SIM_SEC;
  room.dotAccum += SIM_SEC;
  room.dirty = true;

  if (!room.enraged) {
    room.enrageRemainingSec -= SIM_SEC;
    if (room.enrageRemainingSec <= 0) {
      room.enraged = true;
      room.enrageRemainingSec = 0;
      for (const e of room.enemies) e.atk = Math.round(e.atk * 1.8);
      pushEvent(room, `${def.name} ENRAGED! (+80% Enemy ATK)`, 'boss', '#EF4444');
    }
  }

  // Nyxor Insta-Kill Stun Check State Machine
  if (room.stunCheck) {
    const lead = getLeadBossEnemy(room);
    if (room.stunCheck.active) {
      room.stunCheck.remainingSec -= SIM_SEC;
      if (room.stunCheck.remainingSec <= 0) {
        const title = room.stunCheck.title;
        room.stunCheck.active = false;
        room.stunCheck.remainingSec = 0;
        room.stunCooldownSec = def.stunCheck?.cooldownSec ?? 11;
        for (const p of getAlivePlayers(room)) {
          p.hp = 0;
          p.shield = 0;
          p.effects = [];
          pushFxBurst(room, {
            sourceType: 'enemy',
            sourceId: lead?.uid ?? 'nyxor',
            targetType: 'player',
            targetId: p.id,
            text: 'INSTA-KILL!',
            kind: 'insta_kill',
            element: 'Chaos',
            color: '#F43F5E',
          });
        }
        pushEvent(
          room,
          `CRITICAL FAILURE! Nyxor unleashed ${title} — unshieldable annihilation!`,
          'boss',
          '#EF4444'
        );
        checkCombatEnd(room);
        return true;
      }
    } else if (lead && lead.hp > 0 && lead.staggeredSec <= 0) {
      room.stunCooldownSec -= SIM_SEC;
      if (room.stunCooldownSec <= 0) {
        room.stunCheck.active = true;
        room.stunCheck.maxSec = def.stunCheck?.countdownSec ?? 9.0;
        room.stunCheck.remainingSec = room.stunCheck.maxSec;
        room.stunCheck.stunProgress = 0;
        room.stunCheck.maxStun = getScaledBossStun(def, room.players.size);
        lead.telegraph = null;
        pushEvent(
          room,
          `⚠ CRITICAL ALERT: Nyxor is channeling ${room.stunCheck.title}! Fill the Stun Bar before timer hits 0!`,
          'boss',
          '#F43F5E'
        );
      }
    }
  }

  // Tick enemy timers & effects
  for (const enemy of room.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.staggeredSec > 0) enemy.staggeredSec = Math.max(0, enemy.staggeredSec - SIM_SEC);
    if (enemy.tauntSec > 0) {
      enemy.tauntSec = Math.max(0, enemy.tauntSec - SIM_SEC);
      if (enemy.tauntSec <= 0) enemy.tauntTargetId = null;
    }
    enemy.effects = enemy.effects
      .map((e) => ({ ...e, remainingSec: e.remainingSec - SIM_SEC }))
      .filter((e) => e.remainingSec > 0);
  }

  // Tick players + auto-attacks + Auto-Cast AI (locked to Auto + 3x)
  for (const p of room.players.values()) {
    if (p.guardSec > 0) p.guardSec = Math.max(0, p.guardSec - SIM_SEC);
    if (p.guardCdSec > 0) p.guardCdSec = Math.max(0, p.guardCdSec - SIM_SEC);
    if (p.interceptSec > 0) p.interceptSec = Math.max(0, p.interceptSec - SIM_SEC);
    if (p.tauntCdSec > 0) p.tauntCdSec = Math.max(0, p.tauntCdSec - SIM_SEC);
    if (p.reviveCdSec > 0) p.reviveCdSec = Math.max(0, p.reviveCdSec - SIM_SEC);
    if (p.shield > 0) {
      p.shieldSec = Math.max(0, p.shieldSec - SIM_SEC);
      if (p.shieldSec <= 0) p.shield = 0;
    }
    for (const sl of p.slots) {
      if (sl.cdSec > 0) sl.cdSec = Math.max(0, sl.cdSec - SIM_SEC);
    }
    p.effects = p.effects
      .map((e) => ({ ...e, remainingSec: e.remainingSec - SIM_SEC }))
      .filter((e) => e.remainingSec > 0);

    if (p.hp > 0 && p.connected && getAliveEnemies(room).length > 0) {
      p.autoAttackAccum += SIM_SEC;
      const interval = getAttackIntervalSec(p.spd);
      if (p.autoAttackAccum >= interval) {
        p.autoAttackAccum -= interval;
        const targetEnemy = resolvePlayerTargetEnemy(room, p);
        if (targetEnemy) {
          const hit = dealHitToEnemy(room, p, targetEnemy, 0.58, 0, 0, false, 'Light');
          p.threat += hit.dmg * (p.role === 'knight' ? 1.8 : 0.9);
          addLight(p, 8, syn.allLightGainPct);
          addEnemyStagger(room, p, targetEnemy, 2.8);
          advanceNyxorStunCheck(room, p, 4);
          pushFxBurst(room, {
            sourceType: 'player',
            sourceId: p.id,
            targetType: 'enemy',
            targetId: targetEnemy.uid,
            text: hit.isCrit ? `${hit.dmg.toLocaleString()}!` : hit.dmg.toLocaleString(),
            kind: hit.isCrit ? 'crit' : 'damage',
            element: 'Light',
            color: hit.isCrit ? '#FBBF24' : '#FFFFFF',
          });
        }
      }

      runAutoPlayerAI(room, p, def);
      if (room.status !== 'active') return true;
    }
  }

  // Periodic DoT / Regen every 2.0s of simulation time
  if (room.dotAccum >= 2.0) {
    room.dotAccum -= 2.0;
    for (const enemy of room.enemies) {
      if (enemy.hp <= 0) continue;
      for (const eff of enemy.effects) {
        if ((eff.id === 'burn' || eff.id === 'poison') && enemy.hp > 0) {
          const dot = Math.round(enemy.maxHp * Math.min(0.012, eff.value / 700));
          enemy.hp = Math.max(0, enemy.hp - dot);
        }
      }
    }
    for (const p of getAlivePlayers(room)) {
      const regen = p.effects.find((e) => e.id === 'regen');
      if (regen) {
        const heal = Math.round(p.maxHp * (regen.value / 100) * (1 + syn.healReceivedPct / 100));
        p.hp = Math.min(p.maxHp, p.hp + heal);
      }
      const burn = p.effects.find((e) => e.id === 'burn' && e.kind === 'debuff');
      if (burn) {
        p.hp = Math.max(1, p.hp - Math.round(p.maxHp * 0.045));
      }
    }
  }

  // Enemy AI per alive unit
  for (const enemy of room.enemies) {
    if (enemy.hp <= 0 || enemy.staggeredSec > 0) continue;
    // Pause Nyxor normal telegraphs while channeling Stun Check
    if (def.category === 'abyssal_maw' && enemy.isBossUnit && room.stunCheck?.active) continue;

    if (enemy.telegraph) {
      enemy.telegraph.remainingSec -= SIM_SEC;
      if (enemy.telegraph.remainingSec <= 0) {
        const tele = enemy.telegraph;
        enemy.telegraph = null;
        enemy.nextActionInSec = enemy.attackIntervalSec;
        const bossWeaken = enemy.effects.find((e) => e.id === 'weaken');
        const bossChained = enemy.effects.find((e) => e.id === 'chained');
        const bossFrozen = enemy.effects.find((e) => e.id === 'frozen');
        const atkPenalty =
          (bossWeaken ? 1 - Math.min(25, bossWeaken.value) / 100 : 1) *
          (bossChained ? 0.85 : 1) *
          (bossFrozen ? 0.85 : 1);
        const effAtk = enemy.atk * atkPenalty;

        if (tele.kind === 'strike' || tele.kind === 'tank_buster') {
          const target = selectEnemyTarget(room, enemy);
          if (target) {
            const mult = tele.kind === 'tank_buster' ? 1.5 : 1.0;
            const dealt = applyDamageToPlayer(room, target, effAtk * mult, false, enemy);
            pushEvent(
              room,
              `${enemy.name} hit ${target.displayName} with ${tele.label} (-${dealt.toLocaleString()})`,
              'boss',
              tele.kind === 'tank_buster' ? '#EF4444' : '#F97316'
            );
          }
        } else if (tele.kind === 'seismic_slam') {
          let total = 0;
          for (const ally of getAlivePlayers(room)) {
            total += applyDamageToPlayer(room, ally, effAtk * 0.72, true, enemy);
          }
          pushEvent(
            room,
            `${enemy.name} unleashed ${tele.label} across party (-${total.toLocaleString()})`,
            'boss',
            '#EF4444'
          );
        } else if (tele.kind === 'void_drain') {
          for (const ally of getAlivePlayers(room)) {
            applyDamageToPlayer(room, ally, effAtk * 0.55, true, enemy);
            if (ally.hp > 0 && ally.guardSec <= 0) {
              ally.lightGauge = Math.max(0, ally.lightGauge - 10);
              upsertEffect(ally.effects, {
                id: 'weaken',
                label: 'Void Mark',
                value: 15,
                remainingSec: 6,
                kind: 'debuff',
                color: '#C084FC',
              });
            }
          }
          pushEvent(
            room,
            `${enemy.name} triggered Void Drain (-10% Light & Void Mark to unguarded allies)!`,
            'status',
            '#E879F9'
          );
        } else if (tele.kind === 'corruption') {
          for (const ally of getAlivePlayers(room)) {
            applyDamageToPlayer(room, ally, effAtk * 0.45, true, enemy);
            if (ally.hp > 0) {
              upsertEffect(ally.effects, {
                id: 'burn',
                label: 'Corruption',
                value: 4.5,
                remainingSec: 8,
                kind: 'debuff',
                color: '#F43F5E',
              });
            }
          }
          pushEvent(room, `${enemy.name} inflicted Corruption on the party!`, 'status', '#F43F5E');
        }
      }
    } else {
      enemy.nextActionInSec -= SIM_SEC;
      if (enemy.nextActionInSec <= 0) {
        const pattern: CoopBossTelegraph['kind'][] =
          def.category === 'abyssal_maw' && enemy.isBossUnit
            ? ['strike', 'tank_buster', 'void_drain', 'seismic_slam', 'corruption']
            : enemy.isBossUnit
            ? ['strike', 'tank_buster', 'strike', 'seismic_slam', 'corruption']
            : ['strike', 'strike', 'tank_buster'];
        const kind = pattern[enemy.actionCycle % pattern.length];
        enemy.actionCycle += 1;
        const target = selectEnemyTarget(room, enemy);
        const totalSec =
          kind === 'seismic_slam'
            ? 2.8
            : kind === 'tank_buster'
            ? 2.4
            : kind === 'void_drain'
            ? 2.3
            : kind === 'corruption'
            ? 2.2
            : 1.4;
        const label =
          kind === 'seismic_slam'
            ? 'Seismic Slam (AoE)'
            : kind === 'tank_buster'
            ? 'Tank Buster'
            : kind === 'void_drain'
            ? 'Void Drain (AoE)'
            : kind === 'corruption'
            ? 'Rift Corruption (AoE)'
            : 'Strike';
        enemy.telegraph = {
          kind,
          label,
          targetPlayerId: kind === 'strike' || kind === 'tank_buster' ? target?.id ?? null : null,
          targetName: kind === 'strike' || kind === 'tank_buster' ? target?.displayName ?? null : 'ALL',
          remainingSec: totalSec,
          totalSec,
        };
      }
    }
  }

  checkCombatEnd(room);
  return true;
}

export function leaveRoom(meta: SocketMeta, permanent: boolean): void {
  if (!meta.roomCode || !meta.playerId) return;
  const room = rooms.get(meta.roomCode);
  const pid = meta.playerId;
  meta.roomCode = null;
  if (!room) return;
  const player = room.players.get(pid);
  if (!player) return;

  if (!permanent && (room.status === 'active' || room.status === 'map' || room.status === 'relic')) {
    player.connected = false;
    player.disconnectedAt = Date.now();
    player.ws = null;
    broadcastRoom(room);
    return;
  }

  room.players.delete(pid);
  if (room.dungeon) {
    delete room.dungeon.nodeVotes[pid];
    delete room.dungeon.relicChoicesByPlayer[pid];
  }
  pushEvent(room, `${player.displayName} left the party.`, 'system', '#94A3B8');
  if (room.players.size === 0) {
    rooms.delete(room.code);
  } else {
    if (room.hostId === pid) {
      const next = room.players.keys().next().value;
      if (next) room.hostId = next;
    }
    recomputeRoomSynergies(room);
    if (room.status === 'relic') {
      completeRelicPhaseIfReady(room);
    } else {
      broadcastRoom(room);
    }
  }
  broadcastPublicRoomList();
}

export function handleMessage(meta: SocketMeta, raw: string): void {
  let msg: ClientToServerMessage;
  try {
    msg = JSON.parse(raw) as ClientToServerMessage;
  } catch {
    return;
  }
  if (!msg || typeof msg.type !== 'string') return;

  if (msg.type === 'room:list') {
    send(meta.ws, { type: 'room:list:update', rooms: getPublicRoomList() });
    return;
  }

  if (msg.type === 'room:create') {
    leaveRoom(meta, true);
    const code = generateRoomCode();
    const player = buildServerPlayer(msg.player, meta.ws);
    player.ready = true;
    const bossId = resolveBossId(msg.bossId);
    const bossDef = COOP_BOSS_MAP[bossId] ?? COOP_BOSSES[0];
    const difficulty = resolveCoopDifficulty(bossDef, msg.difficulty);
    const room: ServerRoom = {
      code,
      hostId: player.id,
      isPublic: Boolean(msg.isPublic),
      status: 'lobby',
      bossId,
      difficulty,
      dungeon: null,
      waveIndex: 0,
      elapsedSec: 0,
      enrageRemainingSec: bossDef.enrageSec,
      enraged: false,
      dotAccum: 0,
      clearId: null,
      players: new Map([[player.id, player]]),
      enemies: [],
      stunCheck: null,
      stunCooldownSec: 999,
      fxBursts: [],
      activeSynergies: [],
      recentEvents: [],
      chat: [],
      lastActivityAt: Date.now(),
      dirty: false,
    };
    recomputeRoomSynergies(room);
    rooms.set(code, room);
    meta.playerId = player.id;
    meta.roomCode = code;
    broadcastRoom(room);
    broadcastPublicRoomList();
    return;
  }

  if (msg.type === 'room:join') {
    const code = sanitizeText(msg.roomCode, 8).toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      send(meta.ws, { type: 'room:error', message: `Room ${code} was not found.` });
      return;
    }
    const requestedId =
      typeof msg.player?.clientId === 'string' && /^[a-zA-Z0-9_\-]{4,64}$/.test(msg.player.clientId)
        ? msg.player.clientId
        : null;
    const existing = requestedId ? room.players.get(requestedId) : undefined;
    if (existing) {
      if (room.status === 'lobby' && msg.player) {
        const refreshed = buildServerPlayer(msg.player, meta.ws, existing.id);
        refreshed.ready = existing.ready;
        room.players.set(existing.id, refreshed);
        recomputeRoomSynergies(room);
      } else {
        existing.ws = meta.ws;
        existing.connected = true;
        existing.disconnectedAt = null;
      }
      meta.playerId = existing.id;
      meta.roomCode = room.code;
      room.lastActivityAt = Date.now();
      broadcastRoom(room, true);
      return;
    }
    if (room.status !== 'lobby') {
      send(meta.ws, { type: 'room:error', message: 'That raid is already in progress.' });
      return;
    }
    if (room.players.size >= MAX_PLAYERS) {
      send(meta.ws, { type: 'room:error', message: 'That party is full (4/4).' });
      return;
    }
    leaveRoom(meta, true);
    const player = buildServerPlayer(msg.player, meta.ws);
    room.players.set(player.id, player);
    room.lastActivityAt = Date.now();
    meta.playerId = player.id;
    meta.roomCode = room.code;
    recomputeRoomSynergies(room);
    pushEvent(room, `${player.displayName} joined as ${player.role}.`, 'system', '#38BDF8');
    broadcastRoom(room);
    broadcastPublicRoomList();
    return;
  }

  if (!meta.roomCode || !meta.playerId) return;
  const room = rooms.get(meta.roomCode);
  if (!room) return;
  const player = room.players.get(meta.playerId);
  if (!player) return;

  if (msg.type === 'room:leave') {
    leaveRoom(meta, true);
    send(meta.ws, { type: 'room:left' });
    send(meta.ws, { type: 'room:list:update', rooms: getPublicRoomList() });
    return;
  }

  if (msg.type === 'room:ready' && room.status === 'lobby') {
    player.ready = Boolean(msg.ready);
    room.lastActivityAt = Date.now();
    broadcastRoom(room);
    return;
  }

  if (msg.type === 'room:setBoss' && room.status === 'lobby' && room.hostId === player.id) {
    room.bossId = resolveBossId(msg.bossId);
    const bossDef = COOP_BOSS_MAP[room.bossId] ?? COOP_BOSSES[0];
    room.difficulty = resolveCoopDifficulty(bossDef, msg.difficulty ?? room.difficulty);
    room.enrageRemainingSec = bossDef.enrageSec;
    room.lastActivityAt = Date.now();
    broadcastRoom(room);
    broadcastPublicRoomList();
    return;
  }

  if (msg.type === 'room:setDifficulty' && room.status === 'lobby' && room.hostId === player.id) {
    const bossDef = COOP_BOSS_MAP[room.bossId] ?? COOP_BOSSES[0];
    room.difficulty = resolveCoopDifficulty(bossDef, msg.difficulty);
    room.lastActivityAt = Date.now();
    broadcastRoom(room);
    broadcastPublicRoomList();
    return;
  }

  if (
    msg.type === 'room:start' &&
    room.hostId === player.id &&
    (room.status === 'lobby' || room.status === 'victory' || room.status === 'defeat')
  ) {
    const othersReady = Array.from(room.players.values()).every(
      (p) => p.id === room.hostId || p.ready
    );
    if (!othersReady) {
      send(meta.ws, { type: 'room:error', message: 'Wait for all party members to ready up.' });
      return;
    }
    startRaid(room);
    return;
  }

  if (msg.type === 'room:voteNode' && room.status === 'map' && room.dungeon) {
    const dg = room.dungeon;
    const nodeId = sanitizeText(msg.nodeId, 48);
    if (!dg.availableNodeIds.includes(nodeId)) return;
    const targetNode = dg.nodes.find((n) => n.id === nodeId);
    if (!targetNode) return;

    dg.nodeVotes[player.id] = nodeId;
    room.lastActivityAt = Date.now();

    const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
    const unanimous =
      connectedPlayers.length > 0 &&
      connectedPlayers.every((p) => dg.nodeVotes[p.id] === nodeId);
    if (unanimous) {
      pushEvent(room, `Party voted unanimously for ${targetNode.title}!`, 'system', '#B9D86A');
      enterDungeonNode(room, nodeId);
    } else {
      broadcastRoom(room);
    }
    return;
  }

  if (
    msg.type === 'room:enterVotedNode' &&
    room.status === 'map' &&
    room.dungeon &&
    room.hostId === player.id
  ) {
    const bestId = pickBestDungeonNodeId(room);
    if (bestId) enterDungeonNode(room, bestId);
    return;
  }

  if (msg.type === 'room:pickRelic' && room.status === 'relic' && room.dungeon) {
    const dg = room.dungeon;
    const choices = dg.relicChoicesByPlayer[player.id];
    if (!choices || choices.length === 0) return;
    const relic = choices.find((r) => r.id === msg.relicId);
    if (!relic) return;

    applyRelicToPlayer(room, player, relic);
    dg.pickedRelicIdsByPlayer[player.id] = [
      ...(dg.pickedRelicIdsByPlayer[player.id] ?? []),
      relic.id,
    ];
    delete dg.relicChoicesByPlayer[player.id];
    room.lastActivityAt = Date.now();
    pushEvent(room, `${player.displayName} claimed Relic: ${relic.name}`, 'synergy', relic.color);
    completeRelicPhaseIfReady(room);
    return;
  }

  if (
    msg.type === 'room:finishDungeon' &&
    room.status === 'map' &&
    room.dungeon &&
    room.hostId === player.id &&
    room.dungeon.maxClearedStageNum >= 1
  ) {
    const def = COOP_BOSS_MAP[room.bossId] ?? COOP_BOSSES[0];
    const diffScale = getCoopDifficultyScaling(def, room.difficulty);
    const rankInfo = evaluateCoopDungeonRank(
      room.bossId,
      diffScale.difficulty,
      room.dungeon.maxClearedStageNum
    );
    room.status = 'victory';
    room.enemies = [];
    room.clearId = `clr_${crypto.randomBytes(6).toString('hex')}`;
    room.lastActivityAt = Date.now();
    pushEvent(
      room,
      `${player.displayName} concluded expedition at Stage ${room.dungeon.maxClearedStageNum}/${room.dungeon.totalStages} (Rank ${rankInfo.rank})!`,
      'system',
      '#B9D86A'
    );
    broadcastRoom(room);
    return;
  }

  if (msg.type === 'room:returnLobby' && room.hostId === player.id && room.status !== 'active') {
    const bossDef = COOP_BOSS_MAP[room.bossId] ?? COOP_BOSSES[0];
    recomputeRoomSynergies(room);
    const syn = getSynergyTotals(room);
    room.status = 'lobby';
    room.dungeon = null;
    room.waveIndex = 0;
    room.enemies = [];
    room.stunCheck = null;
    room.fxBursts = [];
    room.clearId = null;
    room.elapsedSec = 0;
    room.enraged = false;
    room.enrageRemainingSec = bossDef.enrageSec;
    for (const p of room.players.values()) {
      p.relicAtkPct = 0;
      p.relicDefPct = 0;
      p.relicMaxHpPct = 0;
      p.relicCritRate = 0;
      p.relicCritDmg = 0;
      p.relicLightGainPct = 0;
      p.relicBossDmgPct = 0;
      p.relicPostBattleHealPct = 0;
      p.maxHp = Math.round(p.baseMaxHp * (1 + syn.allHpPct / 100));
      p.hp = p.maxHp;
      p.shield = 0;
      p.shieldCap = Math.round(p.maxHp * getCoopShieldCapPct(p.role));
      p.effects = [];
      p.ready = p.id === room.hostId;
    }
    room.lastActivityAt = Date.now();
    broadcastRoom(room);
    broadcastPublicRoomList();
    return;
  }

  if (msg.type === 'room:chat') {
    const now = Date.now();
    if (now - player.lastChatAt < 500) return;
    const text = sanitizeText(msg.text, 180);
    if (!text) return;
    player.lastChatAt = now;
    const chatMsg: CoopChatMessage = {
      id: `cm_${crypto.randomBytes(4).toString('hex')}`,
      senderId: player.id,
      senderName: player.displayName,
      role: player.role,
      text,
      ts: now,
    };
    room.chat.push(chatMsg);
    if (room.chat.length > 40) room.chat.splice(0, room.chat.length - 40);
    room.lastActivityAt = now;
    for (const ally of room.players.values()) {
      send(ally.ws, { type: 'room:chat:append', message: chatMsg });
    }
    return;
  }

  if (msg.type === 'combat:target' && room.status === 'active') {
    const uid = sanitizeText(msg.enemyUid, 64);
    if (room.enemies.some((e) => e.uid === uid && e.hp > 0)) {
      player.focusedEnemyUid = uid;
      broadcastRoom(room);
    }
    return;
  }

  if (msg.type === 'combat:tactic') {
    const t = msg.tactic;
    if (t === 'balanced' || t === 'save_ult' || t === 'defensive') {
      player.tactic = t;
      room.lastActivityAt = Date.now();
      broadcastRoom(room);
    }
    return;
  }

  if (msg.type === 'combat:cast') {
    const idx = Number(msg.skillIndex);
    if (idx === 0 || idx === 1 || idx === 2 || idx === 3) {
      handleSkillCast(room, player, idx);
      if (room.dirty) broadcastRoom(room);
    }
    return;
  }

  if (msg.type === 'combat:guard' && triggerPlayerBrace(room, player)) {
    broadcastRoom(room);
    return;
  }

  if (msg.type === 'combat:taunt' && triggerPlayerTaunt(room, player)) {
    broadcastRoom(room);
    return;
  }

  if (msg.type === 'combat:revive' && triggerPlayerRevive(room, player, String(msg.targetPlayerId ?? ''))) {
    broadcastRoom(room);
  }
}

