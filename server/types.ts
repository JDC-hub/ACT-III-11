import type { WebSocket } from 'ws';
import { COOP_SPEED_MULT } from '../src/data/coopData.ts';
import type {
  CoopActiveEffect,
  CoopAscensionId,
  CoopAutoTactic,
  CoopBossId,
  CoopBossTelegraph,
  CoopChatMessage,
  CoopCombatEvent,
  CoopDifficulty,
  CoopDungeonNodeDef,
  CoopDungeonRelicDef,
  CoopElement,
  CoopEnemyArchetype,
  CoopEnemyTier,
  CoopFxBurst,
  CoopHeroClass,
  CoopRoleId,
  CoopRoomStatus,
  CoopSkillSpec,
  CoopStunCheckState,
  TeamSynergyBonus,
} from '../src/data/coopData.ts';

export const MAX_PLAYERS = 4;
export const TICK_MS = 200;
export const TICK_SEC = TICK_MS / 1000;
export const SIM_SEC = TICK_SEC * COOP_SPEED_MULT;
export const ROOM_IDLE_TTL_MS = 20 * 60 * 1000;
export const DISCONNECT_GRACE_MS = 60 * 1000;

export interface ServerSkillSlot {
  spec: CoopSkillSpec;
  level: number;
  rarity: string;
  stars: number;
  cdSec: number;
}

export interface ServerPlayer {
  id: string;
  displayName: string;
  heroClass: CoopHeroClass;
  heroGender: 'boy' | 'girl';
  ascendedClass: CoopAscensionId | null;
  role: CoopRoleId;
  outfitId: string;
  level: number;
  combatPower: number;
  ready: boolean;
  connected: boolean;
  disconnectedAt: number | null;
  ws: WebSocket | null;
  baseMaxHp: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  critRate: number;
  critDmg: number;
  defPen: number;
  skillDmgBonus: number;
  dmgRed: number;
  lightGainBonus: number;
  shield: number;
  shieldCap: number;
  shieldSec: number;
  lightGauge: number;
  threat: number;
  guardSec: number;
  guardCdSec: number;
  interceptSec: number;
  tauntCdSec: number;
  reviveCdSec: number;
  focusedEnemyUid: string | null;
  tactic: CoopAutoTactic;
  autoAttackAccum: number;
  relicAtkPct: number;
  relicDefPct: number;
  relicMaxHpPct: number;
  relicCritRate: number;
  relicCritDmg: number;
  relicLightGainPct: number;
  relicBossDmgPct: number;
  relicPostBattleHealPct: number;
  slots: ServerSkillSlot[];
  effects: CoopActiveEffect[];
  stats: {
    damageDealt: number;
    healingDone: number;
    damageBlocked: number;
    synergiesTriggered: number;
  };
  lastChatAt: number;
  lastCastAt: number;
}

export interface ServerEnemy {
  uid: string;
  name: string;
  tier: CoopEnemyTier;
  archetype: CoopEnemyArchetype;
  element: CoopElement;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  shieldElement?: CoopElement;
  armor: number;
  maxArmor: number;
  atk: number;
  baseDef: number;
  attackIntervalSec: number;
  nextActionInSec: number;
  actionCycle: number;
  stagger: number;
  maxStagger: number;
  staggeredSec: number;
  tauntTargetId: string | null;
  tauntSec: number;
  telegraph: CoopBossTelegraph | null;
  effects: CoopActiveEffect[];
  isBossUnit: boolean;
  veilShieldTriggered: boolean;
}

export interface ServerDungeonState {
  totalStages: number;
  currentStageNum: number;
  maxClearedStageNum: number;
  nodes: CoopDungeonNodeDef[];
  clearedNodeIds: string[];
  availableNodeIds: string[];
  activeNodeId: string | null;
  activeWaveIdx: number;
  nodeVotes: Record<string, string>;
  bossHpScale: number;
  highRiskClears: number;
  routeBonusGold: number;
  routeBonusEssence: number;
  routeBonusShards: number;
  relicChoicesByPlayer: Record<string, CoopDungeonRelicDef[]>;
  pickedRelicIdsByPlayer: Record<string, string[]>;
  phaseDeadlineAt: number | null;
  revivesCount: number;
}

export interface ServerRoom {
  code: string;
  hostId: string;
  isPublic: boolean;
  status: CoopRoomStatus;
  bossId: CoopBossId;
  difficulty: CoopDifficulty;
  dungeon: ServerDungeonState | null;
  waveIndex: number;
  elapsedSec: number;
  enrageRemainingSec: number;
  enraged: boolean;
  dotAccum: number;
  clearId: string | null;
  players: Map<string, ServerPlayer>;
  enemies: ServerEnemy[];
  stunCheck: CoopStunCheckState | null;
  stunCooldownSec: number;
  fxBursts: CoopFxBurst[];
  activeSynergies: TeamSynergyBonus[];
  recentEvents: CoopCombatEvent[];
  chat: CoopChatMessage[];
  lastActivityAt: number;
  dirty: boolean;
}

export interface SocketMeta {
  ws: WebSocket;
  playerId: string | null;
  roomCode: string | null;
  alive: boolean;
}

