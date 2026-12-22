import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PixelGuideButton } from './PixelGuideButton';
import { PixelPartyUsersIcon, PixelSparkleBadge } from './PixelGachaLogos';
import {
  ArrowLeft,
  Bot,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Crosshair,
  Crown,
  Hammer,
  HeartPulse,
  Lock,
  LogIn,
  LogOut,
  MessageSquare,
  PackageCheck,
  Play,
  RefreshCw,
  Send,
  Shield,
  ShieldAlert,
  Skull,
  Sparkles,
  Swords,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ComputedStats,
  EnemyArchetype,
  EnemyTier,
  GameState,
  Rarity,
  SkillElement,
} from '../types/game';
import {
  SKILLS,
  getSkillCooldownSec,
  hasAetherisUnlocked,
  hasTerravoraUnlocked,
} from '../data/gameData';
import { isAbyssalMawErratic } from '../data/actProgressionData';
import { getPoiAccessGate } from '../data/worldMapData';
import { FeatureHintBanner } from './FeatureHintBanner';
import { useGameAct } from '../contexts/GameActContext';
import {
  CLASS_SYNERGY_PROFILES,
  COOP_BOSSES,
  COOP_BOSS_MAP,
  COOP_DUNGEON_RELICS,
  COOP_SHIELD_LOCK_RATIO,
  COOP_SKILL_MAP,
  COOP_SPEED_MULT,
  CoopAutoTactic,
  CoopBossDef,
  CoopBossId,
  CoopChatMessage,
  CoopCombatEvent,
  CoopDifficulty,
  CoopDungeonNodeSnapshot,
  CoopDungeonStateSnapshot,
  CoopFxBurst,
  CoopHeroLoadoutPayload,
  CoopLaunchIntent,
  CoopPlayerSnapshot,
  CoopPublicRoomSummary,
  CoopRewardsPayload,
  CoopRoleId,
  CoopRoomEnemySnapshot,
  CoopRoomSnapshot,
  ServerToClientMessage,
  TEAM_SYNERGY_BONUSES,
  getCoopDifficultyScaling,
  getMissingRoleSuggestions,
  getScaledCoopRewards,
  getSoloBossDisplayStats,
  resolveCoopDifficulty,
} from '../data/coopData';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isFirebaseConfigured,
} from '../firebase';
import { formatCompact } from '../utils/format';
import { ClassLogo } from './ClassLogo';
import { EnemyTierTag, HeroSprite, MonsterSprite } from './GameArt';
import { PixelBattleScenery } from './PixelBattleScenery';
import { PowerBadge, SwordStaffCrestIcon } from './PowerBadge';
import { ResourceSprite } from './ResourceArt';
import { ActiveSkillVfx, PixelSlashArc, SkillBattleVfx } from './SkillBattleVfx';
import { SkillEmblem } from './SkillEmblem';

interface CoopRaidViewProps {
  state: GameState;
  stats: ComputedStats;
  claimedClearIds: string[];
  launchIntent?: CoopLaunchIntent | null;
  onClearLaunchIntent?: () => void;
  onClaimRewards: (clearId: string, rewards: CoopRewardsPayload) => void;
  onShowToast?: (msg: string) => void;
  onBackToDirectory?: () => void;
  onBattleStateChange?: (active: boolean, continentId?: string, isBoss?: boolean) => void;
}

interface LeaderboardEntry {
  clearId: string;
  bossId: CoopBossId;
  clearTimeSec: number;
  partySize: number;
  leaderName: string;
  partySummary: string;
  synergyCount: number;
  roles: CoopRoleId[];
}

interface PlayerProfileDoc {
  raidClears: number;
  totalDamageDealt: number;
  totalHealingDone: number;
}

const ROLE_TEXT_CLASS: Record<CoopRoleId, string> = {
  knight: 'text-amber-300',
  cleric: 'text-emerald-300',
  assassin: 'text-rose-300',
  sorcerer: 'text-indigo-300',
  swordsman: 'text-sky-300',
  mage: 'text-violet-300',
};

const ROLE_BORDER_CLASS: Record<CoopRoleId, string> = {
  knight: 'border-amber-400/60',
  cleric: 'border-emerald-400/60',
  assassin: 'border-rose-400/60',
  sorcerer: 'border-indigo-400/60',
  swordsman: 'border-sky-400/60',
  mage: 'border-violet-400/60',
};

const ELEMENT_DOT_CLASS: Record<string, string> = {
  Earth: 'bg-amber-400',
  Void: 'bg-violet-400',
  Ash: 'bg-orange-500',
  Chaos: 'bg-fuchsia-400',
  Fire: 'bg-rose-400',
  Water: 'bg-sky-400',
  Air: 'bg-emerald-300',
  Light: 'bg-yellow-300',
};

function useDecisionCountdown(deadlineAt?: number | null): number | null {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!deadlineAt) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 200);
    return () => window.clearInterval(id);
  }, [deadlineAt]);

  if (!deadlineAt) return null;
  return Math.max(0, Math.ceil((deadlineAt - nowMs) / 1000));
}

function getTabClientId(): string {
  try {
    const existing = sessionStorage.getItem('sxs_coop_client_id');
    if (existing && /^[a-zA-Z0-9_\-]{8,64}$/.test(existing)) return existing;
    const fresh = `plr_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
    sessionStorage.setItem('sxs_coop_client_id', fresh);
    return fresh;
  } catch {
    return `plr_${Math.random().toString(36).slice(2, 10)}`;
  }
}

function getWsUrl(): string {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws`;
}

function formatSec(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return mins > 0 ? `${mins}:${rem < 10 ? '0' : ''}${rem.toFixed(1)}` : `${rem.toFixed(1)}s`;
}

function sanitizeDisplayName(raw: string | null | undefined): string {
  const cleaned = (raw ?? '').replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim();
  return cleaned.slice(0, 24) || 'Adventurer';
}

function mapElementForVfx(el: string): SkillElement {
  if (el === 'Fire' || el === 'Water' || el === 'Earth' || el === 'Air' || el === 'Light') return el;
  return 'Light';
}

interface CoopEncounterDropdownProps {
  value: CoopBossId;
  difficulty: CoopDifficulty;
  bossAccessMap: Record<CoopBossId, { unlocked: boolean; reason: string }>;
  onChange: (bossId: CoopBossId) => void;
  allowLockedSelection?: boolean;
  compact?: boolean;
}

const CoopEncounterDropdown: React.FC<CoopEncounterDropdownProps> = memo(
  ({
    value,
    difficulty,
    bossAccessMap,
    onChange,
    allowLockedSelection = false,
    compact = false,
  }) => {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement | null>(null);

    const selectedBoss = COOP_BOSS_MAP[value] ?? COOP_BOSSES[0];
    const selectedDiff = resolveCoopDifficulty(selectedBoss, difficulty);
    const selectedDisplay = getSoloBossDisplayStats(selectedBoss, selectedDiff);
    const selectedAccess = bossAccessMap[selectedBoss.id];

    const { act2Unlocked, act3Unlocked } = useGameAct();
    const gearDungeons = useMemo(
      () => COOP_BOSSES.filter((b) => b.category === 'gear_dungeon'),
      []
    );
    const abyssalForms = useMemo(
      () => COOP_BOSSES.filter((b) => b.category === 'abyssal_maw'),
      []
    );
    const factionWarBosses = useMemo(
      () =>
        COOP_BOSSES.filter((b) => {
          if (b.category !== 'faction_war') return false;
          if (allowLockedSelection) return true;
          if (b.id === 'coop_war_terravora') return act2Unlocked;
          if (b.id === 'coop_war_aetheris') return act3Unlocked;
          return true;
        }),
      [act2Unlocked, act3Unlocked, allowLockedSelection]
    );

    useEffect(() => {
      if (!open) return;
      const handlePointerDown = (ev: MouseEvent | TouchEvent) => {
        if (rootRef.current && !rootRef.current.contains(ev.target as Node)) {
          setOpen(false);
        }
      };
      const handleKeyDown = (ev: KeyboardEvent) => {
        if (ev.key === 'Escape') setOpen(false);
      };
      document.addEventListener('mousedown', handlePointerDown);
      document.addEventListener('touchstart', handlePointerDown, { passive: true });
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('mousedown', handlePointerDown);
        document.removeEventListener('touchstart', handlePointerDown);
        document.removeEventListener('keydown', handleKeyDown);
      };
    }, [open]);

    const renderGroup = (heading: string, items: CoopBossDef[], headingColor: string) => (
      <div className="py-1">
        <div
          className={`px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ${headingColor}`}
        >
          {heading}
        </div>
        <div className="space-y-0.5 px-1.5">
          {items.map((b) => {
            const access = bossAccessMap[b.id];
            const unlocked = allowLockedSelection || (access?.unlocked ?? true);
            const active = b.id === value;
            const rowDiff = active ? selectedDiff : 'normal';
            const rowStats = getSoloBossDisplayStats(b, rowDiff);
            return (
              <button
                key={b.id}
                type="button"
                role="option"
                aria-selected={active}
                disabled={!unlocked}
                onClick={() => {
                  if (!unlocked) return;
                  onChange(b.id);
                  setOpen(false);
                }}
                className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 transition ${
                  !unlocked
                    ? 'opacity-50 cursor-not-allowed bg-[#0B0F18]'
                    : active
                    ? 'bg-[#1D263B] ring-1 ring-[#B9D86A]/70 text-white'
                    : 'hover:bg-[#161E2E] text-slate-200'
                }`}
              >
                <div className="min-w-0 flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      ELEMENT_DOT_CLASS[b.element] ?? 'bg-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-white truncate flex items-center gap-1.5">
                      {!unlocked && <Lock className="w-3 h-3 text-amber-300 shrink-0" />}
                      <span className="truncate">{b.title}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate font-mono-num">
                      {unlocked
                        ? `${b.name} · ${b.element} · Lv.${rowStats.level} · ${
                            b.category === 'gear_dungeon'
                              ? `${b.totalStages ?? 8} Stages`
                              : `${b.waves.length} Waves`
                          }`
                        : `Locked · ${access?.reason || 'Progression required'}`}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-1.5">
                  <PowerBadge
                    power={rowStats.recommendedCp}
                    iconSize={11}
                    label="Recommended Power"
                  />
                  {active && <Check className="w-3.5 h-3.5 text-[#B9D86A]" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );

    return (
      <div ref={rootRef} className="relative w-full">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className={`w-full rounded-xl bg-[#0B0E14] border-2 transition flex items-center justify-between gap-2 text-left ${
            open
              ? 'border-[#B9D86A] ring-2 ring-[#B9D86A]/20'
              : 'border-slate-700 hover:border-slate-500'
          } ${compact ? 'px-2.5 py-1.5' : 'px-3 py-2.5'}`}
        >
          <div className="min-w-0 flex items-center gap-2.5">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                ELEMENT_DOT_CLASS[selectedBoss.element] ?? 'bg-slate-400'
              }`}
            />
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-white truncate flex items-center gap-1.5">
                {!(selectedAccess?.unlocked ?? true) && !allowLockedSelection && (
                  <Lock className="w-3 h-3 text-amber-300 shrink-0" />
                )}
                <span className="truncate">{selectedBoss.title}</span>
              </div>
              {!compact && (
                <div className="text-[10px] text-slate-400 font-mono-num truncate">
                  {selectedBoss.name} · {selectedBoss.element} · Lv.{selectedDisplay.level}
                </div>
              )}
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-2">
            <PowerBadge
              power={selectedDisplay.recommendedCp}
              iconSize={11}
              label="Recommended Power"
            />
            <ChevronDown
              className={`w-4 h-4 text-slate-300 transition-transform duration-150 ${
                open ? 'rotate-180 text-[#B9D86A]' : ''
              }`}
            />
          </div>
        </button>

        {open && (
          <div
            role="listbox"
            className="absolute left-0 right-0 z-50 mt-1.5 max-h-80 overflow-y-auto rounded-xl bg-[#0C1018] border-2 border-slate-600 shadow-2xl divide-y divide-slate-800/90"
          >
            {(allowLockedSelection || act2Unlocked) &&
              renderGroup('Terravora Gear Dungeons', gearDungeons, 'text-amber-300')}
            {(allowLockedSelection || act2Unlocked) &&
              renderGroup('Umbral Maelstrom · Nyxor', abyssalForms, 'text-fuchsia-300')}
            {factionWarBosses.length > 0 &&
              renderGroup('Allied Faction Wars (2–4P)', factionWarBosses, 'text-sky-300')}
          </div>
        )}
      </div>
    );
  }
);
CoopEncounterDropdown.displayName = 'CoopEncounterDropdown';

interface CoopRewardChipsProps {
  bossDef: CoopBossDef;
  rewards: CoopRewardsPayload;
  compact?: boolean;
}

const CoopRewardChips: React.FC<CoopRewardChipsProps> = memo(
  ({ bossDef, rewards, compact = false }) => {
    if (bossDef.category === 'abyssal_maw') {
      return (
        <div
          className={`flex items-center gap-2.5 flex-wrap font-mono-num ${
            compact ? 'text-[11px]' : 'text-xs'
          }`}
        >
          {(rewards.gemDrops ?? 0) > 0 && (
            <span className="inline-flex items-center gap-1.5 font-extrabold text-fuchsia-200 whitespace-nowrap">
              <Sparkles className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
              <span>
                +{rewards.gemDrops} Weapon Gem{(rewards.gemDrops ?? 0) > 1 ? 's' : ''}
              </span>
            </span>
          )}
          {(rewards.abyssalPrisms ?? 0) > 0 && (
            <span className="inline-flex items-center gap-1.5 font-extrabold text-cyan-200 whitespace-nowrap">
              <ResourceSprite kind="abyssalPrism" size={14} />
              <span>+{rewards.abyssalPrisms} Abyssal Prisms</span>
            </span>
          )}
        </div>
      );
    }

    return (
      <div
        className={`flex items-center gap-x-3 gap-y-1.5 flex-wrap font-mono-num ${
          compact ? 'text-[11px]' : 'text-xs'
        }`}
      >
        {rewards.gold > 0 && (
          <span className="inline-flex items-center gap-1 text-amber-200 font-bold whitespace-nowrap">
            <ResourceSprite kind="gold" size={14} />
            <span>+{formatCompact(rewards.gold)}</span>
          </span>
        )}
        {(rewards.exp ?? 0) > 0 && (
          <span className="inline-flex items-center gap-1 text-emerald-200 font-bold whitespace-nowrap">
            <span>+{formatCompact(rewards.exp ?? 0)} EXP</span>
          </span>
        )}
        {rewards.skillEssence > 0 && (
          <span className="inline-flex items-center gap-1 text-cyan-200 font-bold whitespace-nowrap">
            <ResourceSprite kind="skillEssence" size={14} />
            <span>+{rewards.skillEssence}</span>
          </span>
        )}
        {rewards.starShards > 0 && (
          <span className="inline-flex items-center gap-1 text-sky-200 font-bold whitespace-nowrap">
            <ResourceSprite kind="starShards" size={14} />
            <span>+{rewards.starShards}</span>
          </span>
        )}
        {rewards.astralOre > 0 && (
          <span className="inline-flex items-center gap-1 text-indigo-200 font-bold whitespace-nowrap">
            <ResourceSprite kind="astralOre" size={14} />
            <span>+{rewards.astralOre}</span>
          </span>
        )}
        {(rewards.lockstones ?? 0) > 0 && (
          <span className="inline-flex items-center gap-1 text-amber-300 font-bold whitespace-nowrap">
            <ResourceSprite kind="lockstone" size={14} />
            <span>+{rewards.lockstones}</span>
          </span>
        )}
        {rewards.gearDungeonId && (
          <span className="text-[11px] font-bold text-amber-100 whitespace-nowrap">
            + Gear / Set Shards
          </span>
        )}
      </div>
    );
  }
);
CoopRewardChips.displayName = 'CoopRewardChips';

interface CoopArenaStageProps {
  room: CoopRoomSnapshot;
  clientId: string;
  me?: CoopPlayerSnapshot;
  currentBossDef: CoopBossDef;
  aliveEnemies: CoopRoomEnemySnapshot[];
  activeVfx: ActiveSkillVfx | null;
  nowTs: number;
  onLeave: () => void;
  onTargetEnemy: (uid: string) => void;
  onRevivePlayer: (playerId: string) => void;
}

const CoopArenaStage: React.FC<CoopArenaStageProps> = memo(
  ({
    room,
    clientId,
    me,
    currentBossDef,
    aliveEnemies,
    activeVfx,
    nowTs,
    onLeave,
    onTargetEnemy,
    onRevivePlayer,
  }) => {
    return (
      <div className="relative rounded-2xl border-2 border-slate-700 bg-[#0B0E14] overflow-hidden min-h-[295px] sm:min-h-[340px] flex flex-col justify-between p-2.5 sm:p-3">
        <PixelBattleScenery
          theme={currentBossDef.sceneTheme}
          chaosRiftOverlay={currentBossDef.chaosRiftOverlay}
        />

        <div className="relative z-20 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-2 py-0.5 rounded-md bg-[#0B0E14]/90 border border-[#B9D86A]/60 text-[10px] font-extrabold font-pixel text-[#B9D86A]">
              {room.dungeon
                ? `STAGE ${room.dungeon.currentStageNum}/${room.dungeon.totalStages} · WAVE ${room.waveIndex + 1}/${room.totalWaves}`
                : `WAVE ${room.waveIndex + 1}/${room.totalWaves}`}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[#0B0E14]/85 border border-slate-700 text-[10px] font-bold text-slate-200 truncate max-w-[230px]">
              {room.waveLabel}
            </span>
            {room.dungeon?.rankBreakdown && room.dungeon.maxClearedStageNum >= 1 && (
              <span
                className="px-2 py-0.5 rounded-md bg-[#0B0E14]/85 border border-slate-700 text-[10px] font-mono-num font-extrabold"
                style={{ color: room.dungeon.rankBreakdown.color }}
              >
                Rank {room.dungeon.rankBreakdown.rank}
              </span>
            )}
            <span className="px-2 py-0.5 rounded-md bg-[#0B0E14]/85 border border-sky-400/40 text-[10px] font-mono-num font-bold text-sky-200">
              {room.players.length}/4 Party
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[#0B0E14]/90 border border-amber-400/60 text-[10px] font-mono-num font-extrabold text-amber-200 inline-flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-300" />
              <span>AUTO · {room.speedMult ?? COOP_SPEED_MULT}×</span>
            </span>
            {room.enraged && (
              <span className="px-2 py-0.5 rounded-md bg-rose-950/90 border border-rose-400 text-[10px] font-extrabold text-rose-200">
                ENRAGED
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-[10px] font-mono-num">
            <span className="px-2 py-0.5 rounded-md bg-[#0B0E14]/85 border border-slate-700 text-slate-200">
              {formatSec(room.elapsedSec)}
            </span>
            <span
              className={`px-2 py-0.5 rounded-md bg-[#0B0E14]/85 border font-bold ${
                room.enrageRemainingSec <= 30
                  ? 'border-rose-400 text-rose-300'
                  : 'border-slate-700 text-slate-300'
              }`}
            >
              Enrage {room.enrageRemainingSec}s
            </span>
            <button
              type="button"
              onClick={onLeave}
              className="px-2 py-0.5 rounded-md bg-[#1C2230]/95 border border-slate-600 text-slate-200 hover:text-white font-bold"
            >
              Leave
            </button>
          </div>
        </div>

        {room.stunCheck?.active && room.status === 'active' && (
          <div className="relative z-30 mx-auto mt-1.5 w-full max-w-lg rounded-xl border-2 border-rose-500 bg-[#220612]/95 px-3 py-2 shadow-xl">
            <div className="flex items-center justify-between gap-2 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider">
              <span className="text-rose-200 font-pixel">
                ⚠ CRITICAL ALERT: {room.stunCheck.title}
              </span>
              <span className="font-mono-num text-amber-300 whitespace-nowrap">
                {room.stunCheck.remainingSec.toFixed(1)}s TO INSTA-KILL
              </span>
            </div>
            <div className="mt-0.5 text-[10px] text-rose-100/90 font-semibold">
              Fill Stun Bar with Attacks, Skills, Ultimates &amp; Brace/Taunt before timer expires!
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <div>
                <div className="flex justify-between text-[10px] font-mono-num text-fuchsia-200 font-bold mb-0.5">
                  <span>STUN CHECK BAR</span>
                  <span>
                    {Math.min(
                      100,
                      Math.round(
                        (room.stunCheck.stunProgress / Math.max(1, room.stunCheck.maxStun)) * 100
                      )
                    )}
                    %
                  </span>
                </div>
                <div className="h-2 rounded-xs bg-[#0B0E14] border border-fuchsia-400/70 p-[1px] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-fuchsia-400 transition-all duration-100"
                    style={{
                      width: `${Math.min(
                        100,
                        (room.stunCheck.stunProgress / Math.max(1, room.stunCheck.maxStun)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] font-mono-num text-rose-200 font-bold mb-0.5">
                  <span>ERASURE TIMER</span>
                  <span>{room.stunCheck.remainingSec.toFixed(1)}s</span>
                </div>
                <div className="h-2 rounded-xs bg-[#0B0E14] border border-rose-500/80 p-[1px] overflow-hidden">
                  <div
                    className="h-full bg-rose-500 transition-all duration-100"
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(
                          100,
                          (room.stunCheck.remainingSec / Math.max(0.1, room.stunCheck.maxSec)) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeVfx && (
          <SkillBattleVfx
            vfx={activeVfx}
            heroAnchor={{ x: 22, y: 74 }}
            enemyAnchor={{ x: 76, y: 66 }}
          />
        )}

        <div className="relative z-10 flex items-end justify-between gap-2 pt-3 pb-1 mt-auto">
          <div className="grid grid-cols-2 gap-x-2 gap-y-2 items-end max-w-[46%]">
            {room.players.map((p) => {
              const isMe = p.id === clientId;
              const recentOut = room.fxBursts.find(
                (b) => b.sourceType === 'player' && b.sourceId === p.id && nowTs - b.ts < 420
              );
              const recentIn = room.fxBursts.filter(
                (b) => b.targetType === 'player' && b.targetId === p.id && nowTs - b.ts < 900
              );
              const latestHit = recentIn.find(
                (b) => b.kind === 'boss_hit' || b.kind === 'insta_kill'
              );
              const canRevive = Boolean(
                me && me.alive && me.role === 'cleric' && me.reviveCdSec <= 0 && !p.alive
              );
              const hpPct = (p.hp / Math.max(1, p.maxHp)) * 100;
              const shPct = p.shieldCap > 0 ? (p.shield / p.shieldCap) * 100 : 0;

              return (
                <div key={p.id} className="relative flex flex-col items-center">
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none z-30 flex flex-col items-center">
                    {recentIn.slice(-2).map((fx) => (
                      <span
                        key={fx.id}
                        className={`animate-damage-pop pixel-dmg-text font-pixel text-[11px] font-extrabold whitespace-nowrap ${
                          fx.kind === 'heal'
                            ? 'text-emerald-300'
                            : fx.kind === 'shield'
                            ? 'text-amber-300'
                            : 'text-rose-400'
                        }`}
                      >
                        {fx.text}
                      </span>
                    ))}
                  </div>

                  {latestHit && nowTs - latestHit.ts < 350 && (
                    <div className="absolute inset-0 m-auto flex items-center justify-center pointer-events-none z-25">
                      <PixelSlashArc color="#FB7185" size={62} mirror />
                    </div>
                  )}

                  <div
                    className={`relative rounded-xl p-0.5 ${
                      isMe ? 'ring-2 ring-[#B9D86A]/80 bg-[#0B0E14]/35' : ''
                    } ${!p.alive ? 'opacity-50 grayscale' : ''}`}
                  >
                    {p.alive ? (
                      <HeroSprite
                        heroClass={p.heroClass}
                        gender={p.heroGender}
                        ascendedClass={p.ascendedClass}
                        outfitId={p.outfitId}
                        action={
                          latestHit && nowTs - latestHit.ts < 320
                            ? 'hit'
                            : recentOut
                            ? 'attack'
                            : 'idle'
                        }
                        skillGlowColor={recentOut?.color ?? null}
                        size={room.players.length <= 2 ? 78 : 64}
                      />
                    ) : (
                      <div className="w-16 h-16 flex flex-col items-center justify-center bg-[#0B0E14]/80 rounded-xl border border-rose-500/50">
                        <Skull className="w-6 h-6 text-rose-400" />
                        {canRevive && (
                          <button
                            type="button"
                            onClick={() => onRevivePlayer(p.id)}
                            className="mt-1 px-1.5 py-0.5 rounded bg-emerald-400 text-[#0B0E14] text-[10px] font-extrabold"
                          >
                            Revive
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="w-24 sm:w-28 mt-0.5 bg-[#0B0E14]/88 rounded-md px-1.5 py-0.5 border border-slate-800">
                    <div className="flex items-center justify-between text-[10px] font-bold text-white truncate">
                      <span className={`truncate ${ROLE_TEXT_CLASS[p.role]}`}>
                        {p.displayName}
                      </span>
                      {p.guardSec > 0 && <Shield className="w-3 h-3 text-sky-300 ml-0.5 shrink-0" />}
                    </div>
                    <div className="h-1.5 rounded-xs bg-[#080B10] overflow-hidden mt-0.5">
                      <div
                        className="h-full bg-emerald-400 transition-all duration-150"
                        style={{ width: `${Math.max(0, Math.min(100, hpPct))}%` }}
                      />
                    </div>
                    {p.shieldCap > 0 && p.shield > 0 && (
                      <div className="h-1 rounded-xs bg-[#080B10] overflow-hidden mt-0.5">
                        <div
                          className="h-full bg-amber-300 transition-all duration-150"
                          style={{ width: `${Math.max(0, Math.min(100, shPct))}%` }}
                        />
                      </div>
                    )}
                    <div className="h-1 rounded-xs bg-[#080B10] overflow-hidden mt-0.5">
                      <div
                        className="h-full bg-yellow-300 transition-all duration-150"
                        style={{ width: `${Math.max(0, Math.min(100, p.lightGauge))}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-end justify-end gap-2 sm:gap-3 max-w-[52%]">
            {aliveEnemies.map((enemy) => {
              const isFocused = me?.focusedEnemyUid === enemy.uid;
              const hpPct = (enemy.hp / Math.max(1, enemy.maxHp)) * 100;
              const shieldPct =
                enemy.maxShield > 0 ? (enemy.shield / Math.max(1, enemy.maxShield)) * 100 : 0;
              const armorPct =
                enemy.maxArmor > 0 ? (enemy.armor / Math.max(1, enemy.maxArmor)) * 100 : 0;
              const recentEnemyPopups = room.fxBursts.filter(
                (b) => b.targetType === 'enemy' && b.targetId === enemy.uid && nowTs - b.ts < 850
              );
              const hitRecently = recentEnemyPopups.some((b) => nowTs - b.ts < 350);
              const spriteSize =
                aliveEnemies.length === 1
                  ? enemy.isBossUnit
                    ? 124
                    : 96
                  : enemy.isBossUnit
                  ? 96
                  : 70;

              return (
                <button
                  key={enemy.uid}
                  type="button"
                  onClick={() => onTargetEnemy(enemy.uid)}
                  title={`Click to target ${enemy.name}`}
                  className={`relative flex flex-col items-center focus-visible:outline-none transition-transform ${
                    isFocused ? 'scale-[1.04]' : 'opacity-90 hover:opacity-100'
                  }`}
                >
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none z-30 flex flex-col items-center">
                    {recentEnemyPopups.slice(-2).map((fx) => (
                      <span
                        key={fx.id}
                        className={`animate-damage-pop pixel-dmg-text font-pixel font-extrabold whitespace-nowrap ${
                          fx.kind === 'stagger' || fx.kind === 'stun_break'
                            ? 'text-amber-200 text-sm sm:text-base'
                            : fx.kind === 'crit'
                            ? 'text-amber-300 text-xs sm:text-sm'
                            : 'text-white text-xs'
                        }`}
                      >
                        {fx.text}
                      </span>
                    ))}
                  </div>

                  {isFocused && aliveEnemies.length > 1 && (
                    <span className="absolute -top-2 right-0 z-25 text-amber-300 pointer-events-none">
                      <Crosshair className="w-4 h-4" />
                    </span>
                  )}

                  {hitRecently && !activeVfx && (
                    <div className="absolute inset-0 m-auto flex items-center justify-center pointer-events-none z-25">
                      <PixelSlashArc
                        color={recentEnemyPopups[recentEnemyPopups.length - 1]?.color ?? '#FBBF24'}
                        size={Math.round(spriteSize * 0.85)}
                      />
                    </div>
                  )}

                  <div className="mb-0.5 flex items-center justify-center gap-1 flex-wrap">
                    <EnemyTierTag tier={enemy.tier as EnemyTier} compact />
                    {enemy.staggeredSec > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/25 border border-amber-300 text-[10px] font-extrabold text-amber-200">
                        STAGGERED
                      </span>
                    )}
                  </div>

                  <MonsterSprite
                    biome={currentBossDef.biome}
                    isBoss={enemy.isBossUnit || enemy.tier !== 'regular'}
                    tier={enemy.tier as EnemyTier}
                    archetype={enemy.archetype as EnemyArchetype}
                    element={enemy.element as SkillElement | 'Chaos'}
                    isHit={hitRecently}
                    hitColor={hitRecently ? '#FBBF24' : null}
                    attackPhase={enemy.telegraph ? 'windup' : 'idle'}
                    size={spriteSize}
                  />

                  <div className="w-32 sm:w-40 mt-0.5 bg-[#0B0E14]/90 rounded-lg px-2 py-1 border border-slate-700/80 text-left">
                    <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-white">
                      <span className="truncate">{enemy.name}</span>
                      <span className="font-mono-num text-rose-300 shrink-0">
                        {formatCompact(enemy.hp)}
                      </span>
                    </div>

                    {enemy.shield > 0 && (
                      <div className="h-1.5 rounded-xs bg-[#080B10] border border-cyan-500/60 overflow-hidden mt-0.5">
                        <div
                          className="h-full bg-cyan-400 transition-all duration-150"
                          style={{ width: `${shieldPct}%` }}
                        />
                      </div>
                    )}
                    {enemy.armor > 0 && (
                      <div className="h-1.5 rounded-xs bg-[#080B10] border border-slate-400/60 overflow-hidden mt-0.5">
                        <div
                          className="h-full bg-slate-300 transition-all duration-150"
                          style={{ width: `${armorPct}%` }}
                        />
                      </div>
                    )}
                    <div
                      className={`h-2 rounded-xs bg-[#080B10] border overflow-hidden mt-0.5 ${
                        isFocused ? 'border-amber-400' : 'border-slate-700'
                      }`}
                    >
                      <div
                        className="h-full bg-gradient-to-r from-rose-600 to-orange-400 transition-all duration-150"
                        style={{ width: `${Math.max(0, Math.min(100, hpPct))}%` }}
                      />
                    </div>
                    <div className="h-1 rounded-xs bg-[#080B10] overflow-hidden mt-0.5">
                      <div
                        className="h-full bg-amber-400 transition-all duration-150"
                        style={{
                          width: `${Math.max(
                            0,
                            Math.min(100, (enemy.stagger / Math.max(1, enemy.maxStagger)) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                    {enemy.telegraph && (
                      <div className="mt-1 text-[10px] font-mono-num font-extrabold text-rose-300 truncate">
                        ⚠ {enemy.telegraph.label} ({enemy.telegraph.remainingSec.toFixed(1)}s)
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
);
CoopArenaStage.displayName = 'CoopArenaStage';

function getCoopNodePos(
  node: CoopDungeonNodeSnapshot,
  totalStages: number
): { x: number; y: number } {
  const span = Math.max(1, totalStages - 1);
  const x = 6 + (node.stageNum - 1) * (88 / span);
  const y = node.lane === 'top' ? 20 : node.lane === 'bottom' ? 80 : 50;
  return { x, y };
}

function getShortCoopNodeName(node: CoopDungeonNodeSnapshot): string {
  if (node.kind === 'boss') return 'Boss';
  if (node.kind === 'miniboss') return node.stageNum === 4 ? '1st Boss' : '2nd Boss';
  if (node.kind === 'entry') return 'Gate';
  if (node.kind === 'forge') return 'Forge';
  if (node.kind === 'vault') return 'Vault';
  if (node.kind === 'cache') return 'Depot';
  if (node.kind === 'altar') return 'Altar';
  if (node.kind === 'shrine') return node.stageNum >= 5 ? 'Spring' : 'Shrine';
  if (node.kind === 'vanguard') return 'Vanguard';
  if (node.kind === 'elite') return 'Ambush';
  return node.stageNum === 3 ? 'Armory' : 'Gauntlet';
}

interface CoopDungeonMapPanelProps {
  room: CoopRoomSnapshot;
  dungeon: CoopDungeonStateSnapshot;
  bossDef: CoopBossDef;
  clientId: string;
  isHost: boolean;
  onVoteNode: (nodeId: string) => void;
  onEnterVotedNode: () => void;
  onFinishDungeon: () => void;
  onLeave: () => void;
}

const CoopDungeonMapPanel: React.FC<CoopDungeonMapPanelProps> = memo(
  ({
    room,
    dungeon,
    bossDef,
    clientId,
    isHost,
    onVoteNode,
    onEnterVotedNode,
    onFinishDungeon,
    onLeave,
  }) => {
    const countdownSec = useDecisionCountdown(dungeon.phaseDeadlineAt);
    const [previewNodeId, setPreviewNodeId] = useState<string>(
      () => dungeon.availableNodeIds[0] ?? dungeon.nodes[0]?.id ?? 'n1_entry'
    );

    useEffect(() => {
      if (
        dungeon.availableNodeIds.length > 0 &&
        !dungeon.availableNodeIds.includes(previewNodeId)
      ) {
        setPreviewNodeId(dungeon.availableNodeIds[0]);
      }
    }, [dungeon.availableNodeIds, previewNodeId]);

    const availableSet = useMemo(
      () => new Set(dungeon.availableNodeIds),
      [dungeon.availableNodeIds]
    );
    const clearedSet = useMemo(() => new Set(dungeon.clearedNodeIds), [dungeon.clearedNodeIds]);

    const previewNode = useMemo(
      () => dungeon.nodes.find((n) => n.id === previewNodeId) ?? dungeon.nodes[0],
      [dungeon.nodes, previewNodeId]
    );

    const diffScale = getCoopDifficultyScaling(bossDef, room.difficulty);
    const me = room.players.find((p) => p.id === clientId);
    const myVote = dungeon.nodeVotes[clientId];
    const myPickedRelics = dungeon.pickedRelicIdsByPlayer[clientId] ?? [];

    const votesByNode = useMemo(() => {
      const map: Record<string, CoopPlayerSnapshot[]> = {};
      for (const p of room.players) {
        if (!p.connected) continue;
        const vid = dungeon.nodeVotes[p.id];
        if (vid) {
          if (!map[vid]) map[vid] = [];
          map[vid].push(p);
        }
      }
      return map;
    }, [dungeon.nodeVotes, room.players]);

    const leadingNode = useMemo(() => {
      let bestId = dungeon.availableNodeIds[0];
      let bestScore = -1;
      const hostVote = dungeon.nodeVotes[room.hostId];
      for (const nid of dungeon.availableNodeIds) {
        const count = (votesByNode[nid]?.length ?? 0) + (hostVote === nid ? 0.5 : 0);
        if (count > bestScore) {
          bestScore = count;
          bestId = nid;
        }
      }
      return dungeon.nodes.find((n) => n.id === bestId) ?? previewNode;
    }, [dungeon.availableNodeIds, dungeon.nodeVotes, dungeon.nodes, previewNode, room.hostId, votesByNode]);

    const renderNodeGlyph = (node: CoopDungeonNodeSnapshot, size = 20) => {
      if (node.kind === 'boss') {
        return (
          <MonsterSprite
            biome={bossDef.biome}
            isBoss
            tier="boss"
            archetype={bossDef.archetype}
            element={bossDef.element}
            size={40}
          />
        );
      }
      if (node.kind === 'miniboss') {
        return (
          <MonsterSprite
            biome={bossDef.biome}
            isBoss
            tier="miniboss"
            archetype={(bossDef.minibossArchetype ?? bossDef.archetype) as EnemyArchetype}
            element={bossDef.element}
            size={34}
          />
        );
      }
      if (node.kind === 'forge') {
        return <Hammer style={{ width: size, height: size }} className="text-amber-300" />;
      }
      if (
        node.kind === 'shrine' ||
        node.kind === 'altar' ||
        node.kind === 'vault' ||
        node.kind === 'cache'
      ) {
        return <Sparkles style={{ width: size, height: size }} className="text-cyan-300" />;
      }
      if (node.riskLabel === 'High Risk') {
        return <Skull style={{ width: size, height: size }} className="text-fuchsia-300" />;
      }
      return <Swords style={{ width: size, height: size }} className="text-slate-200" />;
    };

    const isPreviewAvailable = Boolean(previewNode && availableSet.has(previewNode.id));
    const isPreviewCleared = Boolean(previewNode && clearedSet.has(previewNode.id));
    const previewVoters = previewNode ? votesByNode[previewNode.id] ?? [] : [];

    return (
      <div className="space-y-2.5">
        <div className="rounded-2xl bg-[#10141C] border-2 border-slate-700 px-3.5 py-2.5 text-white space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap text-xs font-mono-num">
              <span className="text-sm font-extrabold font-pixel text-amber-300">
                {bossDef.title} · {diffScale.label}
              </span>
              <span className="text-slate-300 font-bold">
                Stage {dungeon.currentStageNum}/{dungeon.totalStages}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-200">
                <Clock className="w-3.5 h-3.5 text-cyan-300" />
                {formatSec(room.elapsedSec)}
              </span>
              {countdownSec !== null && (
                <span
                  className={`px-2 py-0.5 rounded-lg border font-extrabold inline-flex items-center gap-1 ${
                    countdownSec <= 3
                      ? 'bg-rose-950/90 border-rose-400 text-rose-200 animate-pulse'
                      : 'bg-amber-950/70 border-amber-400/70 text-amber-200'
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  <span>Auto-Enter in {countdownSec}s</span>
                </span>
              )}
              {dungeon.rankBreakdown && (
                <span
                  className="font-extrabold"
                  style={{ color: dungeon.rankBreakdown.color }}
                >
                  Rank {dungeon.rankBreakdown.rank}
                </span>
              )}
              {dungeon.bossHpScale < 1 && (
                <span className="text-rose-300 font-bold">
                  Boss -{Math.round((1 - dungeon.bossHpScale) * 100)}% HP
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isHost && dungeon.maxClearedStageNum >= 1 && (
                <button
                  type="button"
                  onClick={onFinishDungeon}
                  className="px-2.5 py-1 rounded-xl bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-500/60 text-xs font-bold text-emerald-200 inline-flex items-center gap-1"
                >
                  <PackageCheck className="w-3.5 h-3.5" />
                  <span>Finish ({dungeon.rankBreakdown?.rank ?? 'D'})</span>
                </button>
              )}
              <button
                type="button"
                onClick={onLeave}
                className="px-2.5 py-1 rounded-xl bg-[#1C2230] border border-slate-700 hover:border-rose-400 text-xs font-bold text-slate-200"
              >
                Leave
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap pt-1.5 border-t border-slate-800/80 text-[11px] font-mono-num">
            <div className="flex items-center gap-3 flex-wrap">
              {room.players.map((p) => {
                const voteNode = dungeon.nodeVotes[p.id]
                  ? dungeon.nodes.find((n) => n.id === dungeon.nodeVotes[p.id])
                  : null;
                return (
                  <div
                    key={p.id}
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[#0B0E14] border ${
                      p.id === clientId ? 'border-[#B9D86A]/60' : 'border-slate-800'
                    }`}
                  >
                    <span className={`font-bold ${ROLE_TEXT_CLASS[p.role]}`}>{p.displayName}</span>
                    <span className="text-emerald-300">
                      {Math.round((p.hp / Math.max(1, p.maxHp)) * 100)}% HP
                    </span>
                    <span className="text-yellow-300">{p.lightGauge}% ✦</span>
                    {voteNode && (
                      <span className="text-cyan-300 font-bold">
                        → {getShortCoopNodeName(voteNode)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {myPickedRelics.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                {myPickedRelics.map((rid, idx) => {
                  const rel = COOP_DUNGEON_RELICS.find((r) => r.id === rid);
                  if (!rel) return null;
                  return (
                    <span key={`${rid}_${idx}`} style={{ color: rel.color }} className="font-extrabold">
                      {rel.name}
                      {idx < myPickedRelics.length - 1 ? ' ·' : ''}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-[#0C101A] border-2 border-slate-700 overflow-x-auto overflow-y-hidden">
          <div
            className={`relative ${
              dungeon.totalStages >= 9 ? 'min-w-[800px]' : 'min-w-[660px]'
            } h-[215px] w-full select-none`}
          >
            <svg
              viewBox="0 0 220 72"
              preserveAspectRatio="none"
              shapeRendering="crispEdges"
              className="absolute inset-0 w-full h-full pointer-events-none pixelated"
            >
              {dungeon.nodes.map((node) => {
                const from = getCoopNodePos(node, dungeon.totalStages);
                const fromCleared = clearedSet.has(node.id);
                return node.nextNodeIds.map((nextId) => {
                  const target = dungeon.nodes.find((n) => n.id === nextId);
                  if (!target) return null;
                  const to = getCoopNodePos(target, dungeon.totalStages);
                  const toCleared = clearedSet.has(nextId);
                  const toAvail = availableSet.has(nextId);
                  const activePath =
                    (fromCleared && toCleared) || (fromCleared && toAvail);
                  return (
                    <line
                      key={`${node.id}_${nextId}`}
                      x1={Math.round(from.x * 2.2)}
                      y1={Math.round(from.y * 0.72)}
                      x2={Math.round(to.x * 2.2)}
                      y2={Math.round(to.y * 0.72)}
                      stroke={
                        fromCleared && toCleared
                          ? '#34D399'
                          : activePath
                          ? '#22D3EE'
                          : '#334155'
                      }
                      strokeWidth={activePath ? 1.5 : 1}
                      strokeDasharray={activePath ? undefined : '2 2'}
                    />
                  );
                });
              })}
            </svg>

            {dungeon.nodes.map((node) => {
              const pos = getCoopNodePos(node, dungeon.totalStages);
              const isCleared = clearedSet.has(node.id);
              const isAvailable = availableSet.has(node.id);
              const isSelected = previewNode?.id === node.id;
              const isMyVote = myVote === node.id;
              const voters = votesByNode[node.id] ?? [];
              const stageDone = dungeon.nodes.some(
                (n) => n.stageNum === node.stageNum && clearedSet.has(n.id)
              );
              const isSkipped = stageDone && !isCleared;

              const isRect =
                node.kind === 'shrine' ||
                node.kind === 'forge' ||
                node.kind === 'altar' ||
                node.kind === 'vault' ||
                node.kind === 'cache';

              const sizeClass =
                node.kind === 'boss'
                  ? 'w-14 h-14'
                  : node.kind === 'miniboss'
                  ? 'w-12 h-12'
                  : isRect
                  ? 'w-11 h-10'
                  : 'w-11 h-11';

              const borderClass = isMyVote
                ? 'border-[#B9D86A] ring-2 ring-[#B9D86A]/50'
                : isSelected
                ? 'border-amber-300 ring-2 ring-amber-300/40'
                : isCleared
                ? 'border-emerald-400'
                : isAvailable
                ? node.kind === 'boss'
                  ? 'border-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.5)]'
                  : node.kind === 'miniboss'
                  ? 'border-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.45)]'
                  : 'border-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.45)]'
                : node.riskLabel === 'High Risk'
                ? 'border-fuchsia-500/40'
                : 'border-slate-700';

              return (
                <div
                  key={node.id}
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="absolute flex flex-col items-center"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewNodeId(node.id);
                      if (isAvailable) {
                        onVoteNode(node.id);
                      }
                    }}
                    title={node.title}
                    className={`relative ${sizeClass} ${
                      isRect ? 'rounded-xl' : 'rounded-full'
                    } border-2 bg-[#121726] flex items-center justify-center transition-transform duration-150 ${
                      isAvailable
                        ? 'hover:scale-110 cursor-pointer z-20'
                        : isSkipped
                        ? 'opacity-35 z-10'
                        : 'opacity-80 hover:opacity-100 z-10'
                    } ${borderClass}`}
                  >
                    {renderNodeGlyph(node)}

                    {isCleared && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border border-[#0B0E14] flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-[#0B0E14]" strokeWidth={3} />
                      </span>
                    )}

                    {!isCleared && node.healPctOnEnter && (
                      <span className="absolute -top-2 -right-2 px-1 rounded bg-emerald-950 border border-emerald-500/60 text-[8px] font-mono-num font-bold text-emerald-300">
                        +{node.healPctOnEnter}%
                      </span>
                    )}
                    {!isCleared && !node.healPctOnEnter && node.offersRelicChoice && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 border border-[#0B0E14] text-[9px] font-extrabold text-[#0B0E14] flex items-center justify-center">
                        ★
                      </span>
                    )}
                    {voters.length > 0 && (
                      <span className="absolute -bottom-1.5 -right-1.5 px-1 rounded bg-[#B9D86A] border border-[#0B0E14] text-[9px] font-mono-num font-extrabold text-[#0B0E14]">
                        {voters.length}
                      </span>
                    )}
                  </button>

                  <span
                    className={`mt-1 text-[10px] font-extrabold font-pixel leading-none whitespace-nowrap ${
                      isMyVote
                        ? 'text-[#B9D86A]'
                        : isSelected
                        ? 'text-amber-300'
                        : isAvailable
                        ? 'text-cyan-300'
                        : isCleared
                        ? 'text-emerald-300'
                        : 'text-slate-500'
                    }`}
                  >
                    {getShortCoopNodeName(node)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {previewNode && (
          <div className="rounded-2xl bg-[#161C28] border-2 border-slate-700 px-3.5 py-2.5 text-white flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#0B0E14] border border-slate-700 flex items-center justify-center shrink-0">
                {renderNodeGlyph(previewNode, 18)}
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold font-pixel text-white truncate">
                  {previewNode.stageNum}/{dungeon.totalStages} · {previewNode.title}
                </div>
                <div className="text-[11px] font-mono-num text-slate-300 flex items-center gap-2 flex-wrap">
                  <span
                    className={
                      previewNode.riskLabel === 'High Risk'
                        ? 'text-fuchsia-300 font-bold'
                        : previewNode.riskLabel === 'Final Boss'
                        ? 'text-rose-300 font-bold'
                        : previewNode.riskLabel === '1st Mini-Boss' ||
                          previewNode.riskLabel === '2nd Mini-Boss'
                        ? 'text-amber-300 font-bold'
                        : 'text-emerald-300 font-bold'
                    }
                  >
                    {previewNode.riskLabel}
                  </span>
                  <span>· {previewNode.waveCount}W</span>
                  {previewNode.healPctOnEnter && (
                    <span className="text-emerald-300">· +{previewNode.healPctOnEnter}% HP</span>
                  )}
                  {previewNode.lightBonusOnEnter && (
                    <span className="text-yellow-300">· +{previewNode.lightBonusOnEnter}% ✦</span>
                  )}
                  {previewNode.offersRelicChoice && (
                    <span className="text-amber-300">· +Relic</span>
                  )}
                  {previewNode.riskLabel === 'High Risk' && (
                    <span className="text-purple-300 font-bold">· +Gear Drop</span>
                  )}
                  {previewVoters.length > 0 && (
                    <span className="text-[#B9D86A] font-bold">
                      · Votes: {previewVoters.map((v) => v.displayName).join(', ')}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {isPreviewCleared ? (
                <span className="text-xs font-mono-num font-bold text-emerald-400">Cleared</span>
              ) : isPreviewAvailable ? (
                <button
                  type="button"
                  onClick={() => onVoteNode(previewNode.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 ${
                    myVote === previewNode.id
                      ? 'bg-[#B9D86A]/20 border-[#B9D86A] text-[#B9D86A]'
                      : 'bg-cyan-400 hover:brightness-105 border-cyan-300 text-[#0B0E14]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{myVote === previewNode.id ? 'Voted' : 'Vote Node'}</span>
                </button>
              ) : (
                <span className="text-xs font-mono-num text-slate-500">Locked</span>
              )}

              {isHost && dungeon.availableNodeIds.length > 0 && (
                <button
                  type="button"
                  onClick={onEnterVotedNode}
                  className="px-3.5 py-1.5 rounded-xl bg-[#B9D86A] hover:brightness-105 text-[#0B0E14] text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>
                    Enter {leadingNode ? `(${getShortCoopNodeName(leadingNode)})` : 'Node'}
                  </span>
                </button>
              )}

              {!isHost && me && dungeon.availableNodeIds.length > 0 && (
                <span className="text-[11px] text-slate-400 font-semibold">
                  {room.players.filter((p) => p.connected).length > 1
                    ? 'Unanimous vote enters automatically, or Host enters.'
                    : 'Click a node to vote.'}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);
CoopDungeonMapPanel.displayName = 'CoopDungeonMapPanel';

interface CoopDungeonRelicPanelProps {
  room: CoopRoomSnapshot;
  dungeon: CoopDungeonStateSnapshot;
  clientId: string;
  onPickRelic: (relicId: string) => void;
}

const CoopDungeonRelicPanel: React.FC<CoopDungeonRelicPanelProps> = memo(
  ({ room, dungeon, clientId, onPickRelic }) => {
    const countdownSec = useDecisionCountdown(dungeon.phaseDeadlineAt);
    const myChoices = dungeon.relicChoicesByPlayer[clientId] ?? [];
    const pendingPlayers = room.players.filter(
      (p) => p.connected && (dungeon.relicChoicesByPlayer[p.id]?.length ?? 0) > 0
    );

    return (
      <div className="rounded-2xl bg-[#161B27] border-2 border-cyan-500/60 p-4 text-white space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-extrabold font-pixel text-cyan-300">
                Choose 1 Relic Boon
              </h3>
              {countdownSec !== null && (
                <span
                  className={`px-2 py-0.5 rounded-lg border text-[11px] font-mono-num font-extrabold inline-flex items-center gap-1 ${
                    countdownSec <= 3
                      ? 'bg-rose-950/90 border-rose-400 text-rose-200 animate-pulse'
                      : 'bg-amber-950/70 border-amber-400/70 text-amber-200'
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  <span>Auto-Pick in {countdownSec}s</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300">
              Each party member selects a personal Relic before advancing to Stage{' '}
              {dungeon.currentStageNum}/{dungeon.totalStages}.
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-mono-num">
            {room.players
              .filter((p) => p.connected)
              .map((p) => {
                const picking = (dungeon.relicChoicesByPlayer[p.id]?.length ?? 0) > 0;
                return (
                  <span
                    key={p.id}
                    className={`px-2 py-0.5 rounded-lg border ${
                      picking
                        ? 'bg-[#0B0E14] border-slate-700 text-amber-200'
                        : 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
                    }`}
                  >
                    {p.displayName} {picking ? '...' : '✓'}
                  </span>
                );
              })}
          </div>
        </div>

        {myChoices.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {myChoices.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onPickRelic(rel.id)}
                className="group rounded-2xl bg-[#10141C] hover:bg-[#1A2130] border-2 border-slate-700 hover:border-amber-400 p-4 text-left flex flex-col justify-between gap-2 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-mono-num font-extrabold"
                      style={{ color: rel.color }}
                    >
                      {rel.tag}
                    </span>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="text-sm font-extrabold font-pixel text-white mt-1">
                    {rel.name}
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{rel.desc}</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-[#0B0E14]/80 border border-slate-800 px-4 py-6 text-center space-y-1">
            <div className="text-sm font-extrabold font-pixel text-emerald-300">
              Relic Selected!
            </div>
            <div className="text-xs text-slate-300">
              Waiting for{' '}
              {pendingPlayers.length > 0
                ? pendingPlayers.map((p) => p.displayName).join(', ')
                : 'allies'}{' '}
              to choose a Relic...
            </div>
          </div>
        )}
      </div>
    );
  }
);
CoopDungeonRelicPanel.displayName = 'CoopDungeonRelicPanel';

interface CoopActionBarProps {
  me: CoopPlayerSnapshot;
  speedMult?: number;
  skillLevels?: Record<string, number>;
  skillRarities?: Partial<Record<string, Rarity>>;
  skillStars?: Record<string, number>;
  downedAllies: CoopPlayerSnapshot[];
  onSetTactic: (tactic: CoopAutoTactic) => void;
  onCast: (idx: 0 | 1 | 2 | 3) => void;
  onGuard: () => void;
  onTaunt: () => void;
  onRevive: (targetPlayerId: string) => void;
}

const TACTIC_OPTIONS: Array<{ id: CoopAutoTactic; label: string; hint: string }> = [
  { id: 'balanced', label: 'Balanced', hint: 'Cast Ult & skills off cooldown' },
  { id: 'save_ult', label: 'Save Ult (Stun)', hint: 'Hold Ultimates for Stun Check windows' },
  { id: 'defensive', label: 'Defensive', hint: 'Prioritize early heals & Braces' },
];

const CoopActionBar: React.FC<CoopActionBarProps> = memo(
  ({
    me,
    speedMult = COOP_SPEED_MULT,
    skillLevels,
    skillRarities,
    skillStars,
    downedAllies,
    onSetTactic,
    onCast,
    onGuard,
    onTaunt,
    onRevive,
  }) => {
    const activeTactic: CoopAutoTactic = me.tactic ?? 'balanced';
    return (
      <div className="rounded-2xl bg-[#131722] border border-slate-700 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap pb-2 border-b border-slate-800/80">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/50 text-[11px] font-mono-num font-extrabold text-amber-200">
            <Bot className="w-3.5 h-3.5 text-amber-300" />
            <span>LOCKED: AUTO · {speedMult}× GRIND</span>
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            {TACTIC_OPTIONS.map((opt) => {
              const active = activeTactic === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.hint}
                  onClick={() => onSetTactic(opt.id)}
                  className={`px-2 py-1 rounded-lg border text-[10px] font-extrabold transition ${
                    active
                      ? 'bg-[#B9D86A] border-[#B9D86A] text-[#0B0E14]'
                      : 'bg-[#0C1018] border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {([0, 1, 2, 3] as const).map((idx) => {
            const skId = me.skillIds[idx];
            const sk = SKILLS.find((s) => s.id === skId);
            const spec = COOP_SKILL_MAP[skId];
            const cd = me.skillCds[idx] ?? 0;
            const isUlt = idx === 3;
            const isPureShield =
              spec &&
              spec.hits === 0 &&
              (spec.shieldPercent ?? 0) > 0 &&
              (spec.healPercent ?? 0) === 0;
            const shieldLocked = Boolean(
              isPureShield &&
                (me.shieldCap <= 0 ||
                  me.shield >= Math.round(me.shieldCap * COOP_SHIELD_LOCK_RATIO))
            );
            const ultLocked = isUlt && me.lightGauge < 100;
            const disabled = !me.alive || cd > 0 || shieldLocked || ultLocked;
            return (
              <button
                key={idx}
                type="button"
                disabled={disabled}
                onClick={() => onCast(idx)}
                className={`relative p-2 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition ${
                  disabled
                    ? 'bg-[#0C1018] border-slate-800 opacity-65 cursor-not-allowed'
                    : isUlt
                    ? 'bg-amber-500/15 border-amber-300 hover:bg-amber-500/25'
                    : 'bg-[#192030] border-slate-600 hover:border-[#B9D86A]'
                }`}
              >
                {sk && (
                  <SkillEmblem
                    skill={sk}
                    size={36}
                    level={skillLevels?.[sk.id] ?? 1}
                    rarity={skillRarities?.[sk.id] ?? 'common'}
                    stars={skillStars?.[sk.id] ?? 0}
                  />
                )}
                <span className="text-[10px] sm:text-[11px] font-bold text-white truncate max-w-full">
                  {spec?.name ?? sk?.name ?? 'Skill'}
                </span>
                <span className="text-[10px] font-mono-num text-slate-300">
                  {cd > 0
                    ? `${cd.toFixed(1)}s`
                    : shieldLocked
                    ? 'CAP'
                    : ultLocked
                    ? `${me.lightGauge}%`
                    : isUlt
                    ? 'READY!'
                    : sk
                    ? `${getSkillCooldownSec(sk)}s`
                    : 'Ready'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            disabled={!me.alive || me.guardCdSec > 0}
            onClick={onGuard}
            className="flex-1 min-w-[110px] py-2 px-3 rounded-xl bg-[#1A2334] border border-sky-400/50 hover:bg-sky-500/15 disabled:opacity-50 text-xs font-extrabold text-sky-200 inline-flex items-center justify-center gap-1.5"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>
              {me.guardCdSec > 0 ? `Brace (${me.guardCdSec.toFixed(1)}s)` : 'Brace (-50%)'}
            </span>
          </button>
          {(me.role === 'knight' || me.role === 'swordsman') && (
            <button
              type="button"
              disabled={!me.alive || me.tauntCdSec > 0}
              onClick={onTaunt}
              className="flex-1 min-w-[120px] py-2 px-3 rounded-xl bg-amber-500/15 border border-amber-400/60 hover:bg-amber-500/25 disabled:opacity-50 text-xs font-extrabold text-amber-200 inline-flex items-center justify-center gap-1.5"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>
                {me.tauntCdSec > 0 ? `Taunt (${me.tauntCdSec.toFixed(1)}s)` : 'Taunt & Intercept'}
              </span>
            </button>
          )}
          {me.role === 'cleric' && downedAllies.length > 0 && (
            <button
              type="button"
              disabled={!me.alive || me.reviveCdSec > 0}
              onClick={() => onRevive(downedAllies[0].id)}
              className="flex-1 min-w-[120px] py-2 px-3 rounded-xl bg-emerald-500/20 border border-emerald-400/60 hover:bg-emerald-500/30 disabled:opacity-50 text-xs font-extrabold text-emerald-200 inline-flex items-center justify-center gap-1.5"
            >
              <HeartPulse className="w-3.5 h-3.5" />
              <span>
                {me.reviveCdSec > 0
                  ? `Revive (${me.reviveCdSec.toFixed(0)}s)`
                  : `Revive ${downedAllies[0].displayName}`}
              </span>
            </button>
          )}
        </div>
      </div>
    );
  }
);
CoopActionBar.displayName = 'CoopActionBar';

interface CoopSidePanelProps {
  recentEvents: CoopCombatEvent[];
  chat: CoopChatMessage[];
  sideTab: 'log' | 'chat';
  onChangeSideTab: (tab: 'log' | 'chat') => void;
  chatInput: string;
  onChangeChatInput: (val: string) => void;
  onSendChat: (e: React.FormEvent) => void;
  chatEndRef: React.RefObject<HTMLDivElement | null>;
}

const CoopSidePanel: React.FC<CoopSidePanelProps> = memo(
  ({
    recentEvents,
    chat,
    sideTab,
    onChangeSideTab,
    chatInput,
    onChangeChatInput,
    onSendChat,
    chatEndRef,
  }) => {
    return (
      <div className="lg:col-span-4 rounded-2xl bg-[#131722] border border-slate-700 p-3 flex flex-col h-[340px] lg:h-[520px]">
        <div className="flex items-center gap-1.5 pb-2 border-b border-slate-800">
          <button
            type="button"
            onClick={() => onChangeSideTab('log')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-extrabold ${
              sideTab === 'log' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Combat Log
          </button>
          <button
            type="button"
            onClick={() => onChangeSideTab('chat')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-extrabold ${
              sideTab === 'chat' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Chat ({chat.length})
          </button>
        </div>

        {sideTab === 'log' ? (
          <div className="flex-1 min-h-0 overflow-y-auto py-2 space-y-1 text-[11px]">
            {recentEvents.map((ev) => (
              <div
                key={ev.id}
                className={`leading-snug ${
                  ev.kind === 'synergy'
                    ? 'text-amber-300 font-bold'
                    : ev.kind === 'heal'
                    ? 'text-emerald-300'
                    : ev.kind === 'shield'
                    ? 'text-sky-300'
                    : ev.kind === 'boss'
                    ? 'text-rose-300'
                    : ev.kind === 'status'
                    ? 'text-orange-300'
                    : ev.kind === 'system'
                    ? 'text-[#B9D86A] font-semibold'
                    : 'text-slate-300'
                }`}
              >
                {ev.text}
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto py-2 space-y-1.5 text-xs">
              {chat.map((m) => (
                <div key={m.id} className="leading-snug break-words">
                  <span className={`font-extrabold ${ROLE_TEXT_CLASS[m.role]}`}>
                    {m.senderName}:
                  </span>{' '}
                  <span className="text-slate-200">{m.text}</span>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form
              onSubmit={onSendChat}
              className="flex items-center gap-1.5 pt-2 border-t border-slate-800"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => onChangeChatInput(e.target.value.slice(0, 180))}
                placeholder="Message party..."
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-400"
              />
              <button
                type="submit"
                className="p-2 rounded-lg bg-sky-400 text-[#0B0E14] shrink-0"
                aria-label="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </>
        )}
      </div>
    );
  }
);
CoopSidePanel.displayName = 'CoopSidePanel';

export const CoopRaidView: React.FC<CoopRaidViewProps> = ({
  state,
  stats,
  claimedClearIds,
  launchIntent,
  onClearLaunchIntent,
  onClaimRewards,
  onShowToast,
  onBackToDirectory,
  onBattleStateChange,
}) => {
  const clientId = useMemo(() => getTabClientId(), []);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const reconnectAttemptRef = useRef(0);
  const activeRoomCodeRef = useRef<string | null>(null);
  const loadoutRef = useRef<CoopHeroLoadoutPayload | null>(null);
  const isPublicRoomRef = useRef(true);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const seenFxIdsRef = useRef<Set<string>>(new Set());
  const lastVfxAtRef = useRef<number>(0);

  const [wsConnected, setWsConnected] = useState(false);
  const [wsError, setWsError] = useState<string | null>(null);
  const [publicRooms, setPublicRooms] = useState<CoopPublicRoomSummary[]>([]);
  const [room, setRoom] = useState<CoopRoomSnapshot | null>(null);
  const [activeVfx, setActiveVfx] = useState<ActiveSkillVfx | null>(null);
  const [burstNowTs, setBurstNowTs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!onBattleStateChange) return;
    if (room && room.status === 'active') {
      const bossDef = COOP_BOSS_MAP[room.bossId];
      const regionId =
        bossDef?.category === 'abyssal_maw' ? 'chaos' : bossDef?.continentId ?? 'earth';
      const isBoss =
        bossDef?.tier === 'overlord' ||
        bossDef?.tier === 'boss' ||
        room.enemies.some((e) => e.isBossUnit);
      onBattleStateChange(true, regionId, isBoss);
    } else {
      onBattleStateChange(false);
    }
  }, [room, onBattleStateChange]);

  useEffect(() => {
    return () => {
      onBattleStateChange?.(false);
    };
  }, [onBattleStateChange]);

  const mawErratic = useMemo(() => isAbyssalMawErratic(state), [state]);

  const terraUnlocked = useMemo(() => hasTerravoraUnlocked(state), [state]);
  const aetherUnlocked = useMemo(() => hasAetherisUnlocked(state), [state]);
  const bossAccessMap = useMemo(() => {
    const out: Record<CoopBossId, { unlocked: boolean; reason: string }> = {
      coop_sun_pyramid: { unlocked: true, reason: '' },
      coop_jade_fault: { unlocked: true, reason: '' },
      coop_sunforge_core: { unlocked: true, reason: '' },
      coop_nyxor_base: {
        unlocked: mawErratic,
        reason: terraUnlocked ? 'Clear Terravora Finale' : 'Unlock later in campaign',
      },
      coop_nyxor_evo1: {
        unlocked: mawErratic,
        reason: terraUnlocked ? 'Clear Terravora Finale' : 'Unlock later in campaign',
      },
      coop_nyxor_evo2: {
        unlocked: mawErratic,
        reason: terraUnlocked ? 'Clear Terravora Finale' : 'Unlock later in campaign',
      },
      coop_war_pelagos: { unlocked: true, reason: '' },
      coop_war_terravora: { unlocked: terraUnlocked, reason: 'Unlock Act II' },
      coop_war_aetheris: { unlocked: aetherUnlocked, reason: 'Unlock Act III' },
    };
    for (const b of COOP_BOSSES) {
      if (b.gearDungeonId) {
        const gate = getPoiAccessGate(b.gearDungeonId, state);
        out[b.id] = { unlocked: gate.unlocked, reason: gate.requirementLabel };
      }
    }
    return out;
  }, [aetherUnlocked, mawErratic, state, terraUnlocked]);

  const isDifficultyUnlockedForBoss = useCallback(
    (boss: CoopBossDef, diff: CoopDifficulty): boolean => {
      if (diff === 'normal') return true;
      if (!boss.gearDungeonId) return true;
      const clears =
        state.dungeonClears?.[boss.gearDungeonId] ??
        (state.liberatedNodes.includes(boss.gearDungeonId) ? ['normal'] : []);
      const normalDone =
        clears.includes('normal') ||
        clears.includes('hard') ||
        clears.includes('insane') ||
        state.liberatedNodes.includes(boss.gearDungeonId);
      const hardDone = clears.includes('hard') || clears.includes('insane');
      if (diff === 'hard') return normalDone;
      if (diff === 'insane') return Boolean(boss.supportedDifficulties?.includes('insane')) && hardDone;
      return false;
    },
    [state.dungeonClears, state.liberatedNodes]
  );

  const defaultBossId = useMemo<CoopBossId>(() => {
    if (mawErratic) return 'coop_nyxor_base';
    if (bossAccessMap.coop_sunforge_core.unlocked) return 'coop_sunforge_core';
    if (bossAccessMap.coop_jade_fault.unlocked) return 'coop_jade_fault';
    return 'coop_sun_pyramid';
  }, [bossAccessMap, mawErratic]);

  const [selectedBossId, setSelectedBossId] = useState<CoopBossId>(
    () => launchIntent?.bossId ?? defaultBossId
  );
  const [selectedDifficulty, setSelectedDifficulty] = useState<CoopDifficulty>(() => {
    const def = COOP_BOSS_MAP[launchIntent?.bossId ?? defaultBossId] ?? COOP_BOSSES[0];
    return resolveCoopDifficulty(def, launchIntent?.difficulty ?? 'normal');
  });
  const [isPublicRoom, setIsPublicRoom] = useState(true);
  const [joinCode, setJoinCode] = useState(() => launchIntent?.joinCode ?? '');
  const [copiedCode, setCopiedCode] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [sideTab, setSideTab] = useState<'log' | 'chat'>('log');
  const [hubTab, setHubTab] = useState<'rooms' | 'leaderboard' | 'synergy'>('rooms');
  const [lbBossFilter, setLbBossFilter] = useState<CoopBossId>(defaultBossId);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profileStats, setProfileStats] = useState<PlayerProfileDoc | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [lbLoading, setLbLoading] = useState(false);
  const [fbError, setFbError] = useState<string | null>(null);
  const [submittedClearIds, setSubmittedClearIds] = useState<string[]>([]);
  const [submittingClear, setSubmittingClear] = useState(false);

  const myRole: CoopRoleId = state.ascendedClass ?? state.heroClass;
  const mySynergyProfile = CLASS_SYNERGY_PROFILES[myRole];

  const heroLoadout = useMemo<CoopHeroLoadoutPayload>(() => {
    const defaultNormals =
      state.heroClass === 'mage'
        ? ['mg_fire_orb', 'mg_earth_spire', 'mg_air_vortex']
        : ['sw_fire_edge', 'sw_water_surge', 'sw_earth_cleave'];
    const skills = [0, 1, 2].map((idx) => {
      const id = state.equippedSkills[idx] ?? defaultNormals[idx];
      return {
        id,
        level: state.skillLevels?.[id] ?? 1,
        rarity: state.skillRarities?.[id] ?? 'common',
        stars: state.skillStars?.[id] ?? 0,
      };
    });
    const ultId =
      state.equippedUltimate || (state.heroClass === 'mage' ? 'mg_light_ult' : 'sw_light_ult');
    return {
      clientId,
      uid: user?.uid ?? null,
      displayName: sanitizeDisplayName(state.heroName || user?.displayName),
      heroClass: state.heroClass,
      heroGender: state.heroGender ?? 'boy',
      ascendedClass: state.ascendedClass ?? null,
      outfitId: state.outfitId ?? 'default',
      level: state.level,
      combatPower: stats.combatPower,
      stats: {
        maxHp: stats.maxHp,
        atk: stats.atk,
        def: stats.def,
        spd: stats.spd,
        critRate: stats.critRate,
        critDmg: stats.critDmg,
        defPen: stats.defPen,
        skillDmgBonus: stats.skillDmgBonus,
        dmgRed: stats.dmgRed,
        lightGainBonus: stats.lightGainBonus,
      },
      skills,
      ultimate: {
        id: ultId,
        level: state.skillLevels?.[ultId] ?? 1,
        rarity: state.skillRarities?.[ultId] ?? 'common',
        stars: state.skillStars?.[ultId] ?? 0,
      },
    };
  }, [clientId, state, stats, user?.displayName, user?.uid]);

  loadoutRef.current = heroLoadout;
  isPublicRoomRef.current = isPublicRoom;

  const sendWs = useCallback((payload: unknown) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setWsError('Reconnecting to raid server...');
      return;
    }
    ws.send(JSON.stringify(payload));
  }, []);

  useEffect(() => {
    if (!launchIntent) return;
    const def = COOP_BOSS_MAP[launchIntent.bossId] ?? COOP_BOSSES[0];
    const diff = resolveCoopDifficulty(def, launchIntent.difficulty);
    setSelectedBossId(def.id);
    setSelectedDifficulty(diff);
    if (launchIntent.joinCode) {
      setJoinCode(launchIntent.joinCode.toUpperCase());
    }
    if (!wsConnected) return;
    if (room) {
      onClearLaunchIntent?.();
      return;
    }
    const playerPayload = loadoutRef.current;
    if (!playerPayload) return;
    const unlocked =
      (bossAccessMap[def.id]?.unlocked ?? true) && isDifficultyUnlockedForBoss(def, diff);
    if (launchIntent.mode === 'create' && unlocked) {
      sendWs({
        type: 'room:create',
        bossId: def.id,
        difficulty: diff,
        isPublic: isPublicRoomRef.current,
        player: playerPayload,
      });
      onClearLaunchIntent?.();
    } else if (launchIntent.mode === 'join' && launchIntent.joinCode) {
      sendWs({
        type: 'room:join',
        roomCode: launchIntent.joinCode.toUpperCase(),
        player: playerPayload,
      });
      onClearLaunchIntent?.();
    } else {
      onClearLaunchIntent?.();
    }
  }, [
    bossAccessMap,
    isDifficultyUnlockedForBoss,
    launchIntent,
    onClearLaunchIntent,
    room,
    sendWs,
    wsConnected,
  ]);

  useEffect(() => {
    let unmounted = false;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlRoom = params.get('room');
      if (urlRoom && /^[a-zA-Z0-9]{4,8}$/.test(urlRoom)) {
        setJoinCode(urlRoom.toUpperCase());
      }
    } catch {
      // Ignore invalid URL
    }

    const connect = () => {
      if (unmounted) return;
      try {
        const ws = new WebSocket(getWsUrl());
        wsRef.current = ws;

        ws.onopen = () => {
          if (unmounted) {
            ws.close();
            return;
          }
          reconnectAttemptRef.current = 0;
          setWsConnected(true);
          setWsError(null);
          if (activeRoomCodeRef.current && loadoutRef.current) {
            ws.send(
              JSON.stringify({
                type: 'room:join',
                roomCode: activeRoomCodeRef.current,
                player: loadoutRef.current,
              })
            );
          } else {
            ws.send(JSON.stringify({ type: 'room:list' }));
          }
        };

        ws.onmessage = (ev) => {
          let msg: ServerToClientMessage;
          try {
            msg = JSON.parse(String(ev.data)) as ServerToClientMessage;
          } catch {
            return;
          }
          if (msg.type === 'room:list:update') {
            setPublicRooms(msg.rooms);
          } else if (msg.type === 'room:state') {
            activeRoomCodeRef.current = msg.room.code;
            setRoom((prev) => ({
              ...msg.room,
              chat: msg.room.chat ?? prev?.chat ?? [],
            }));
            setWsError(null);
          } else if (msg.type === 'room:left') {
            activeRoomCodeRef.current = null;
            setRoom(null);
          } else if (msg.type === 'room:chat:append') {
            setRoom((prev) => {
              if (!prev) return prev;
              const existing = prev.chat ?? [];
              if (existing.some((c) => c.id === msg.message.id)) return prev;
              return { ...prev, chat: [...existing.slice(-39), msg.message] };
            });
          } else if (msg.type === 'room:error') {
            setWsError(msg.message);
            if (msg.message.includes('not found')) {
              activeRoomCodeRef.current = null;
              setRoom(null);
            }
          }
        };

        ws.onclose = () => {
          if (unmounted) return;
          setWsConnected(false);
          const delay = Math.min(8000, 1000 * Math.pow(2, reconnectAttemptRef.current));
          reconnectAttemptRef.current += 1;
          reconnectTimerRef.current = window.setTimeout(connect, delay);
        };

        ws.onerror = () => {
          // Handled on close
        };
      } catch {
        setWsConnected(false);
      }
    };

    connect();
    return () => {
      unmounted = true;
      if (reconnectTimerRef.current !== null) window.clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, []);

  const hasActiveBursts = Boolean(room?.status === 'active' && (room.fxBursts?.length ?? 0) > 0);
  useEffect(() => {
    if (!hasActiveBursts) return;
    setBurstNowTs(Date.now());
    const id = window.setInterval(() => {
      setBurstNowTs(Date.now());
    }, 150);
    return () => window.clearInterval(id);
  }, [hasActiveBursts]);

  useEffect(() => {
    if (!room || room.status !== 'active' || !room.fxBursts?.length) return;
    let latestTrigger: CoopFxBurst | null = null;
    for (const b of room.fxBursts) {
      if (!seenFxIdsRef.current.has(b.id)) {
        seenFxIdsRef.current.add(b.id);
        if (b.sourceType === 'player' && (b.isUltimate || b.kind === 'crit' || b.kind === 'stun_break')) {
          latestTrigger = b;
        }
      }
    }
    if (seenFxIdsRef.current.size > 160) {
      seenFxIdsRef.current = new Set(room.fxBursts.map((b) => b.id));
    }
    if (latestTrigger) {
      const nowMs = Date.now();
      if (!latestTrigger.isUltimate && nowMs - lastVfxAtRef.current < 380) {
        return;
      }
      lastVfxAtRef.current = nowMs;
      const caster = room.players.find((p) => p.id === latestTrigger!.sourceId);
      const id = nowMs + Math.floor(Math.random() * 1000);
      setActiveVfx({
        id,
        color: latestTrigger.color,
        element: mapElementForVfx(latestTrigger.element),
        classType: caster?.heroClass ?? 'swordsman',
        hits: latestTrigger.isUltimate ? 4 : 2,
        isUltimate: Boolean(latestTrigger.isUltimate),
        isCrit: latestTrigger.kind === 'crit' || latestTrigger.kind === 'stun_break',
      });
      const t = window.setTimeout(() => {
        setActiveVfx((cur) => (cur?.id === id ? null : cur));
      }, 460);
      return () => window.clearTimeout(t);
    }
  }, [room]);

  const chatList = room?.chat ?? [];
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [chatList.length, sideTab]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setProfileStats(null);
        setLeaderboard([]);
      }
    });
    return unsub;
  }, []);

  const syncProfile = useCallback(
    async (
      currentUser: User,
      delta?: { clears?: number; damage?: number; healing?: number }
    ): Promise<void> => {
      if (!db) return;
      const uid = currentUser.uid;
      const path = `playerProfiles/${uid}`;
      const ref = doc(db, 'playerProfiles', uid);
      try {
        const snap = await getDoc(ref);
        const displayName = sanitizeDisplayName(state.heroName || currentUser.displayName);
        const ascendedClass = state.ascendedClass ?? 'none';
        const level = Math.max(1, Math.min(120, Math.round(state.level)));
        const combatPower = Math.max(0, Math.min(10000000, Math.round(stats.combatPower)));

        if (!snap.exists()) {
          const initClears = Math.max(0, Math.round(delta?.clears ?? 0));
          const initDmg = Math.max(0, Math.round(delta?.damage ?? 0));
          const initHeal = Math.max(0, Math.round(delta?.healing ?? 0));
          await setDoc(ref, {
            uid,
            displayName,
            heroClass: state.heroClass,
            ascendedClass,
            level,
            combatPower,
            raidClears: initClears,
            totalDamageDealt: initDmg,
            totalHealingDone: initHeal,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfileStats({
            raidClears: initClears,
            totalDamageDealt: initDmg,
            totalHealingDone: initHeal,
          });
        } else {
          const prev = snap.data() as PlayerProfileDoc;
          const nextClears = Math.max(
            prev.raidClears ?? 0,
            (prev.raidClears ?? 0) + Math.max(0, Math.round(delta?.clears ?? 0))
          );
          const nextDmg = Math.max(
            prev.totalDamageDealt ?? 0,
            (prev.totalDamageDealt ?? 0) + Math.max(0, Math.round(delta?.damage ?? 0))
          );
          const nextHeal = Math.max(
            prev.totalHealingDone ?? 0,
            (prev.totalHealingDone ?? 0) + Math.max(0, Math.round(delta?.healing ?? 0))
          );
          await updateDoc(ref, {
            displayName,
            heroClass: state.heroClass,
            ascendedClass,
            level,
            combatPower,
            raidClears: nextClears,
            totalDamageDealt: nextDmg,
            totalHealingDone: nextHeal,
            updatedAt: serverTimestamp(),
          });
          setProfileStats({
            raidClears: nextClears,
            totalDamageDealt: nextDmg,
            totalHealingDone: nextHeal,
          });
        }
        setFbError(null);
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.WRITE, path);
        } catch (wrapped) {
          setFbError(wrapped instanceof Error ? wrapped.message : 'Failed to sync profile.');
        }
      }
    },
    [state.ascendedClass, state.heroClass, state.heroName, state.level, stats.combatPower]
  );

  const loadLeaderboard = useCallback(async () => {
    if (!auth?.currentUser || !db) return;
    const colPath = 'raidClears';
    setLbLoading(true);
    try {
      const q = query(collection(db, colPath), where('isPublic', '==', true), limit(50));
      const snap = await getDocs(q);
      const rows: LeaderboardEntry[] = snap.docs.map((d) => {
        const data = d.data() as LeaderboardEntry;
        return {
          clearId: data.clearId,
          bossId: data.bossId,
          clearTimeSec: Number(data.clearTimeSec),
          partySize: Number(data.partySize),
          leaderName: String(data.leaderName ?? 'Adventurer'),
          partySummary: String(data.partySummary ?? ''),
          synergyCount: Number(data.synergyCount ?? 0),
          roles: Array.isArray(data.roles) ? (data.roles as CoopRoleId[]) : [],
        };
      });
      setLeaderboard(rows);
      setFbError(null);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, colPath);
      } catch {
        setFbError('Could not load leaderboard records.');
      }
    } finally {
      setLbLoading(false);
    }
  }, []);

  const signedInUid = user?.uid ?? null;
  useEffect(() => {
    if (!isFirebaseConfigured || !authReady || !signedInUid || !user || !db) return;
    const firestore = db;
    void (async () => {
      try {
        const snap = await getDoc(doc(firestore, 'playerProfiles', signedInUid));
        if (snap.exists()) {
          const d = snap.data() as PlayerProfileDoc;
          setProfileStats({
            raidClears: d.raidClears ?? 0,
            totalDamageDealt: d.totalDamageDealt ?? 0,
            totalHealingDone: d.totalHealingDone ?? 0,
          });
        }
      } catch {
        // Silent initial read
      }
      await loadLeaderboard();
    })();
  }, [authReady, signedInUid, user, loadLeaderboard]);

  const handleSignIn = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      setFbError('Cloud profiles & leaderboards require Firebase configuration.');
      return;
    }
    setFbError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await syncProfile(cred.user);
      await loadLeaderboard();
      onShowToast?.('Signed in for co-op profiles & leaderboards.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled.';
      if (!msg.includes('popup-closed-by-user')) setFbError(msg);
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
    onShowToast?.('Signed out.');
  };

  const handleRecordClear = async () => {
    if (!user || !room || room.status !== 'victory' || !room.clearId || !db) return;
    const docId = `${room.clearId}_${user.uid.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 10)}`.slice(0, 128);
    if (submittedClearIds.includes(room.clearId)) return;
    setSubmittingClear(true);
    setFbError(null);
    const path = `raidClears/${docId}`;
    try {
      const roles = room.players.slice(0, 4).map((p) => p.role);
      const summary = room.players
        .slice(0, 4)
        .map((p) => `${p.displayName} (${CLASS_SYNERGY_PROFILES[p.role].name})`)
        .join(', ')
        .slice(0, 140);
      await setDoc(doc(db, 'raidClears', docId), {
        clearId: docId,
        ownerId: user.uid,
        bossId: room.bossId,
        clearTimeSec: Math.max(1, Math.min(600, Number(room.elapsedSec.toFixed(1)))),
        partySize: roles.length,
        leaderName: sanitizeDisplayName(state.heroName || user.displayName),
        partySummary: summary || 'Raid Party',
        synergyCount: Math.max(0, Math.min(5, room.activeSynergies.length)),
        roles,
        isPublic: true,
        createdAt: serverTimestamp(),
      });
      const me = room.players.find((p) => p.id === clientId);
      await syncProfile(user, {
        clears: 1,
        damage: me?.stats.damageDealt ?? 0,
        healing: me?.stats.healingDone ?? 0,
      });
      setSubmittedClearIds((prev) => [...prev, room.clearId!]);
      await loadLeaderboard();
      onShowToast?.('Clear recorded to the leaderboard!');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        setFbError('Could not submit clear. Please verify you are signed in.');
      }
    } finally {
      setSubmittingClear(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      const shareUrl = `${window.location.origin}${window.location.pathname}?room=${code}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedCode(true);
      onShowToast?.(`Copied invite link for room ${code}`);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      onShowToast?.(`Share room code: ${code}`);
    }
  };

  const handleSendChat = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const text = chatInput.trim();
      if (!text) return;
      sendWs({ type: 'room:chat', text: text.slice(0, 180) });
      setChatInput('');
    },
    [chatInput, sendWs]
  );

  const me: CoopPlayerSnapshot | undefined = room?.players.find((p) => p.id === clientId);
  const isHost = Boolean(room && room.hostId === clientId);
  const currentBossDef: CoopBossDef = COOP_BOSS_MAP[room?.bossId ?? selectedBossId] ?? COOP_BOSSES[0];
  const activeDifficulty = resolveCoopDifficulty(
    currentBossDef,
    room?.difficulty ?? selectedDifficulty
  );
  const activeDiffScale = getCoopDifficultyScaling(currentBossDef, activeDifficulty);
  const soloBossDisplay = useMemo(
    () => getSoloBossDisplayStats(currentBossDef, activeDifficulty),
    [activeDifficulty, currentBossDef]
  );
  const exactRewards = useMemo(
    () =>
      getScaledCoopRewards(
        currentBossDef,
        1,
        activeDifficulty,
        room?.status === 'victory' && room.dungeon
          ? {
              maxClearedStageNum: Math.max(1, room.dungeon.maxClearedStageNum),
              clearedStages: Math.max(1, room.dungeon.clearedNodeIds.length),
              highRiskClears: room.dungeon.highRiskClears,
              routeBonusGold: room.dungeon.routeBonusGold,
              routeBonusEssence: room.dungeon.routeBonusEssence,
              routeBonusShards: room.dungeon.routeBonusShards,
            }
          : undefined
      ),
    [activeDifficulty, currentBossDef, room?.dungeon, room?.status]
  );

  const filteredLeaderboard = useMemo(
    () =>
      leaderboard
        .filter((e) => e.bossId === lbBossFilter)
        .sort((a, b) => a.clearTimeSec - b.clearTimeSec)
        .slice(0, 20),
    [leaderboard, lbBossFilter]
  );

  const missingTips = useMemo(
    () => (room ? getMissingRoleSuggestions(room.players.map((p) => p.role)) : []),
    [room]
  );

  const downedAllies = useMemo(
    () => (room ? room.players.filter((p) => !p.alive) : []),
    [room]
  );

  const aliveEnemies = useMemo<CoopRoomEnemySnapshot[]>(
    () => (room ? room.enemies.filter((e) => e.hp > 0) : []),
    [room]
  );

  const handleHubEncounterChange = useCallback(
    (nextId: CoopBossId) => {
      const nextDef = COOP_BOSS_MAP[nextId] ?? COOP_BOSSES[0];
      const nextDiff = resolveCoopDifficulty(nextDef, selectedDifficulty);
      const safeDiff = isDifficultyUnlockedForBoss(nextDef, nextDiff) ? nextDiff : 'normal';
      setSelectedBossId(nextId);
      setSelectedDifficulty(safeDiff);
    },
    [isDifficultyUnlockedForBoss, selectedDifficulty]
  );

  const handleLobbyEncounterChange = useCallback(
    (nextId: CoopBossId) => {
      const nextDef = COOP_BOSS_MAP[nextId] ?? COOP_BOSSES[0];
      const nextDiff = resolveCoopDifficulty(nextDef, activeDifficulty);
      const safeDiff = isDifficultyUnlockedForBoss(nextDef, nextDiff) ? nextDiff : 'normal';
      sendWs({ type: 'room:setBoss', bossId: nextId, difficulty: safeDiff });
    },
    [activeDifficulty, isDifficultyUnlockedForBoss, sendWs]
  );

  const handleLeave = useCallback(() => sendWs({ type: 'room:leave' }), [sendWs]);
  const handleTargetEnemy = useCallback(
    (enemyUid: string) => sendWs({ type: 'combat:target', enemyUid }),
    [sendWs]
  );
  const handleRevivePlayer = useCallback(
    (targetPlayerId: string) => sendWs({ type: 'combat:revive', targetPlayerId }),
    [sendWs]
  );
  const handleCast = useCallback(
    (skillIndex: 0 | 1 | 2 | 3) => sendWs({ type: 'combat:cast', skillIndex }),
    [sendWs]
  );
  const handleSetTactic = useCallback(
    (tactic: CoopAutoTactic) => sendWs({ type: 'combat:tactic', tactic }),
    [sendWs]
  );
  const handleGuard = useCallback(() => sendWs({ type: 'combat:guard' }), [sendWs]);
  const handleTaunt = useCallback(() => sendWs({ type: 'combat:taunt' }), [sendWs]);
  const handleVoteNode = useCallback(
    (nodeId: string) => sendWs({ type: 'room:voteNode', nodeId }),
    [sendWs]
  );
  const handleEnterVotedNode = useCallback(
    () => sendWs({ type: 'room:enterVotedNode' }),
    [sendWs]
  );
  const handlePickRelic = useCallback(
    (relicId: string) => sendWs({ type: 'room:pickRelic', relicId }),
    [sendWs]
  );
  const handleFinishDungeon = useCallback(
    () => sendWs({ type: 'room:finishDungeon' }),
    [sendWs]
  );

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-3">
      <div className="max-w-6xl mx-auto space-y-3 pb-4">
        <FeatureHintBanner
          id="coop_raids"
          tone="amber"
          text="Chaos Descent is tuned for 2–4 player squads—pair a Vanguard, DPS, and Support/Healer to clear higher Evo tiers for more Abyssal Prisms."
        />
        <div className="rounded-2xl bg-[#131722] border-2 border-slate-700 px-3.5 py-2.5 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            {onBackToDirectory && (
              <button
                type="button"
                onClick={onBackToDirectory}
                className="px-2.5 py-1.5 rounded-xl bg-[#1C2333] hover:bg-[#273147] border border-slate-700 text-xs font-bold text-white inline-flex items-center gap-1 shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Directory</span>
              </button>
            )}
            <div className="w-9 h-9 rounded-xl bg-[#B9D86A]/15 border border-[#B9D86A]/50 flex items-center justify-center shrink-0">
              <PixelPartyUsersIcon size={20} color="#B9D86A" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <h1 className="text-sm sm:text-base font-extrabold font-pixel text-white truncate">
                  Co-op Battles
                </h1>
                <PixelGuideButton guideId="coop" size="xs" />
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                Terravora Gear Dungeons &amp; Umbral Maelstrom expeditions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {!wsConnected && (
              <span className="px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-400/50 text-[10px] font-bold text-amber-200">
                Reconnecting...
              </span>
            )}
            {isFirebaseConfigured ? (
              user ? (
                <div className="flex items-center gap-2">
                  <div className="text-right leading-tight">
                    <div className="text-[11px] font-bold text-white truncate max-w-[130px]">
                      {sanitizeDisplayName(state.heroName || user.displayName)}
                    </div>
                    <div className="text-[10px] font-mono-num text-emerald-300">
                      {profileStats ? `${profileStats.raidClears} Clears` : 'Synced'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="px-2.5 py-1.5 rounded-lg bg-[#1B2232] border border-slate-700 hover:border-slate-500 text-[11px] font-bold text-slate-200 inline-flex items-center gap-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="px-3 py-1.5 rounded-lg bg-[#1D2536] border border-sky-400/60 hover:bg-sky-500/15 text-[11px] font-extrabold text-sky-200 inline-flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In for Leaderboard</span>
                </button>
              )
            ) : (
              <span className="px-2.5 py-1 rounded-lg bg-[#182030] border border-amber-400/50 text-[10px] font-mono-num font-bold text-amber-200 inline-flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-300" />
                <span>Auto-Grind {COOP_SPEED_MULT}×</span>
              </span>
            )}
          </div>
        </div>

        {(wsError || fbError) && (
          <div className="rounded-xl bg-rose-500/15 border border-rose-400/60 px-3 py-2 flex items-center justify-between gap-2 text-xs text-rose-200">
            <span className="truncate">{wsError ?? fbError}</span>
            <button
              type="button"
              onClick={() => {
                setWsError(null);
                setFbError(null);
              }}
              className="p-0.5 text-rose-200 hover:text-white shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {!room && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-2xl bg-[#131722] border border-slate-700 p-3 flex items-start gap-3">
                <div className="w-14 h-14 rounded-xl bg-[#0B0E14] border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                  <HeroSprite
                    heroClass={state.heroClass}
                    gender={state.heroGender}
                    ascendedClass={state.ascendedClass}
                    outfitId={state.outfitId}
                    size={52}
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <ClassLogo classId={myRole} size={16} />
                    <span className="text-xs font-extrabold font-pixel text-white truncate">
                      {heroLoadout.displayName}
                    </span>
                    <span className={`text-[11px] font-extrabold ${ROLE_TEXT_CLASS[myRole]}`}>
                      {mySynergyProfile.roleTitle}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono-num text-slate-400 flex items-center gap-2 flex-wrap">
                    <span>Lv.{state.level}</span>
                    <PowerBadge power={stats.combatPower} iconSize={11} label="Combat Power" />
                    <span>HP {formatCompact(stats.maxHp)}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug">
                    <span className="text-emerald-300 font-bold">Role:</span>{' '}
                    {mySynergyProfile.teamJob}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#131722] border border-slate-700 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-extrabold font-pixel text-amber-200 flex items-center gap-1.5">
                    <Swords className="w-4 h-4" />
                    <span>Select Co-op Encounter</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">Up to 4 Players</span>
                </div>

                <CoopEncounterDropdown
                  value={selectedBossId}
                  difficulty={activeDifficulty}
                  bossAccessMap={bossAccessMap}
                  onChange={handleHubEncounterChange}
                />

                {currentBossDef.category === 'gear_dungeon' &&
                  currentBossDef.supportedDifficulties && (
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Difficulty
                      </div>
                      <div
                        className={`grid gap-1.5 ${
                          currentBossDef.supportedDifficulties.length === 2
                            ? 'grid-cols-2'
                            : 'grid-cols-3'
                        }`}
                      >
                        {currentBossDef.supportedDifficulties.map((d) => {
                          const dScale = getCoopDifficultyScaling(currentBossDef, d);
                          const diffUnlocked = isDifficultyUnlockedForBoss(currentBossDef, d);
                          const active = activeDifficulty === d;
                          return (
                            <button
                              key={d}
                              type="button"
                              disabled={!diffUnlocked}
                              onClick={() => diffUnlocked && setSelectedDifficulty(d)}
                              className={`px-2.5 py-2 rounded-xl border text-[11px] font-extrabold transition flex flex-col items-center gap-0.5 ${
                                !diffUnlocked
                                  ? 'bg-[#0B0E14] border-slate-800 text-slate-500 opacity-55 cursor-not-allowed'
                                  : active
                                  ? d === 'insane'
                                    ? 'bg-rose-600/30 border-rose-400 text-white'
                                    : d === 'hard'
                                    ? 'bg-fuchsia-600/30 border-fuchsia-400 text-white'
                                    : 'bg-amber-500/20 border-amber-300 text-white'
                                  : 'bg-[#0E131D] border-slate-700 text-slate-300 hover:border-slate-500'
                              }`}
                            >
                              <span className="inline-flex items-center gap-1">
                                {!diffUnlocked && <Lock className="w-3 h-3" />}
                                <span>{dScale.label}</span>
                              </span>
                              <span className="text-[10px] font-mono-num text-amber-200 inline-flex items-center gap-1">
                                <SwordStaffCrestIcon size={10} />
                                <span>{formatCompact(dScale.recommendedCp)}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                <div className="rounded-xl bg-[#0B0E14] border border-slate-800 p-2.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-white truncate">
                        {activeDiffScale.bossName}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono-num">
                        {currentBossDef.regionLabel} ·{' '}
                        {currentBossDef.category === 'gear_dungeon'
                          ? `${currentBossDef.totalStages ?? 8} Stages`
                          : `${currentBossDef.waves.length} Waves`}{' '}
                        · Lv.
                        {soloBossDisplay.level}
                      </div>
                    </div>
                    <PowerBadge
                      power={soloBossDisplay.recommendedCp}
                      iconSize={11}
                      label="Recommended Power"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono-num">
                    <div className="rounded-lg bg-[#121722] px-2 py-1 border border-slate-800/80">
                      <div className="text-slate-400">Boss HP</div>
                      <div className="font-extrabold text-rose-300">
                        {formatCompact(soloBossDisplay.hp)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#121722] px-2 py-1 border border-slate-800/80">
                      <div className="text-slate-400">Boss ATK</div>
                      <div className="font-extrabold text-amber-200">
                        {formatCompact(soloBossDisplay.atk)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#121722] px-2 py-1 border border-slate-800/80">
                      <div className="text-slate-400">Boss DEF</div>
                      <div className="font-extrabold text-sky-200">
                        {formatCompact(soloBossDisplay.def)}
                      </div>
                    </div>
                  </div>

                  <div className="pt-1.5 border-t border-slate-800/90 space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Clear Rewards
                    </div>
                    <CoopRewardChips bossDef={currentBossDef} rewards={exactRewards} compact />
                    {currentBossDef.category === 'gear_dungeon' && (
                      <div className="text-[10px] text-slate-400 leading-snug">
                        {currentBossDef.lootSummary}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isPublicRoom}
                      onChange={(e) => setIsPublicRoom(e.target.checked)}
                      className="rounded border-slate-600 bg-[#0B0E14] accent-[#B9D86A]"
                    />
                    <span>List publicly</span>
                  </label>
                  <button
                    type="button"
                    disabled={
                      !wsConnected ||
                      !(bossAccessMap[selectedBossId]?.unlocked ?? true) ||
                      !isDifficultyUnlockedForBoss(currentBossDef, activeDifficulty)
                    }
                    onClick={() =>
                      sendWs({
                        type: 'room:create',
                        bossId: selectedBossId,
                        difficulty: activeDifficulty,
                        isPublic: isPublicRoom,
                        player: heroLoadout,
                      })
                    }
                    className="px-4 py-2 rounded-xl bg-[#B9D86A] hover:brightness-105 disabled:opacity-50 text-[#0B0E14] text-xs font-extrabold font-pixel"
                  >
                    Create Party
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-[#131722] border border-slate-700 p-3 space-y-2">
                <div className="text-xs font-extrabold font-pixel text-sky-200">
                  Join by Room Code
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const code = joinCode.trim().toUpperCase();
                    if (!code) return;
                    sendWs({ type: 'room:join', roomCode: code, player: heroLoadout });
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
                    placeholder="ABC123"
                    maxLength={6}
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#0B0E14] border border-slate-700 text-sm font-mono-num font-extrabold tracking-widest text-white uppercase placeholder:text-slate-600 focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    disabled={!wsConnected || joinCode.trim().length < 4}
                    className="px-4 py-2 rounded-xl bg-sky-400 hover:brightness-105 disabled:opacity-50 text-[#0B0E14] text-xs font-extrabold font-pixel shrink-0"
                  >
                    Join
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[#131722] border border-slate-700 p-3 flex flex-col min-h-[380px]">
              <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-800 pb-2 mb-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setHubTab('rooms')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 ${
                      hubTab === 'rooms'
                        ? 'bg-[#B9D86A]/20 text-[#B9D86A] border border-[#B9D86A]/50'
                        : 'text-slate-400 hover:text-white border border-transparent'
                    }`}
                  >
                    <PixelPartyUsersIcon size={13} color={hubTab === 'rooms' ? '#B9D86A' : '#94A3B8'} />
                    <span>Open Parties ({publicRooms.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHubTab('leaderboard');
                      if (user) void loadLeaderboard();
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 ${
                      hubTab === 'leaderboard'
                        ? 'bg-amber-400/20 text-amber-200 border border-amber-400/50'
                        : 'text-slate-400 hover:text-white border border-transparent'
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span>Leaderboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHubTab('synergy')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 ${
                      hubTab === 'synergy'
                        ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/50'
                        : 'text-slate-400 hover:text-white border border-transparent'
                    }`}
                  >
                    <PixelSparkleBadge size={13} />
                    <span>Class Synergies</span>
                  </button>
                </div>
                {hubTab === 'rooms' && (
                  <button
                    type="button"
                    onClick={() => sendWs({ type: 'room:list' })}
                    className="p-1.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-slate-300 hover:text-white"
                    title="Refresh parties"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {hubTab === 'rooms' && (
                <div className="space-y-2 flex-1">
                  {publicRooms.length === 0 ? (
                    <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center px-4 gap-2 text-slate-400">
                      <PixelPartyUsersIcon size={30} color="#475569" />
                      <p className="text-xs font-bold text-slate-300">No open parties right now</p>
                      <p className="text-[11px] max-w-sm">
                        Create a party on the left and share the room code or invite link so allies can join in real time.
                      </p>
                    </div>
                  ) : (
                    publicRooms.map((r) => {
                      const boss = COOP_BOSS_MAP[r.bossId] ?? COOP_BOSSES[0];
                      const roomDisplay = getSoloBossDisplayStats(boss, r.difficulty);
                      return (
                        <div
                          key={r.code}
                          className="p-2.5 rounded-xl bg-[#0E131D] border border-slate-800 flex items-center justify-between gap-2 flex-wrap"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-extrabold font-mono-num text-[#B9D86A]">
                                {r.code}
                              </span>
                              <span className="text-xs font-bold text-white truncate">
                                {boss.title}
                              </span>
                              {boss.category === 'gear_dungeon' && (
                                <span className="text-[10px] font-bold uppercase text-amber-200">
                                  · {r.difficulty}
                                </span>
                              )}
                              <span className="text-[10px] font-mono-num text-slate-400">
                                · Lv.{roomDisplay.level}
                              </span>
                              <PowerBadge
                                power={roomDisplay.recommendedCp}
                                iconSize={10}
                                label="Recommended Power"
                              />
                            </div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                              <span>Host: {r.hostName}</span>
                              <span>·</span>
                              <span className="font-mono-num">
                                {r.playerCount}/{r.maxPlayers} Players
                              </span>
                              <span className="inline-flex items-center gap-1">
                                {r.roles.map((roleId, i) => (
                                  <ClassLogo key={`${r.code}-${i}`} classId={roleId} size={13} />
                                ))}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!wsConnected}
                            onClick={() =>
                              sendWs({
                                type: 'room:join',
                                roomCode: r.code,
                                player: heroLoadout,
                              })
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#B9D86A] hover:brightness-105 disabled:opacity-50 text-[#0B0E14] text-xs font-extrabold shrink-0"
                          >
                            Join Party
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {hubTab === 'leaderboard' && (
                <div className="space-y-2.5 flex-1">
                  <CoopEncounterDropdown
                    value={lbBossFilter}
                    difficulty="normal"
                    bossAccessMap={bossAccessMap}
                    allowLockedSelection
                    compact
                    onChange={setLbBossFilter}
                  />
                  {!isFirebaseConfigured ? (
                    <div className="py-12 text-center space-y-2">
                      <Trophy className="w-7 h-7 text-slate-500 mx-auto" />
                      <p className="text-xs text-slate-400 font-semibold">
                        Global leaderboards are offline until Firebase credentials are configured.
                      </p>
                    </div>
                  ) : !user ? (
                    <div className="py-12 text-center space-y-2">
                      <Trophy className="w-7 h-7 text-amber-400/60 mx-auto" />
                      <p className="text-xs text-slate-300 font-semibold">
                        Sign in to view and submit shared clear times.
                      </p>
                      <button
                        type="button"
                        onClick={handleSignIn}
                        className="px-3 py-1.5 rounded-lg bg-sky-400 text-[#0B0E14] text-xs font-extrabold"
                      >
                        Sign In with Google
                      </button>
                    </div>
                  ) : lbLoading ? (
                    <div className="py-10 text-center text-xs text-slate-400">Loading records...</div>
                  ) : filteredLeaderboard.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-400">
                      No clears recorded for this encounter yet.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {filteredLeaderboard.map((entry, idx) => (
                        <div
                          key={entry.clearId}
                          className="p-2 rounded-xl bg-[#0E131D] border border-slate-800 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-6 text-center text-xs font-extrabold font-mono-num ${
                                idx === 0
                                  ? 'text-amber-300'
                                  : idx === 1
                                  ? 'text-slate-200'
                                  : idx === 2
                                  ? 'text-orange-300'
                                  : 'text-slate-500'
                              }`}
                            >
                              #{idx + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">
                                {entry.leaderName}{' '}
                                <span className="text-[11px] text-slate-400 font-normal">
                                  ({entry.partySize}P · {entry.synergyCount} synergies)
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                {entry.partySummary}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="hidden sm:flex items-center gap-0.5">
                              {entry.roles.map((r, i) => (
                                <ClassLogo key={`${entry.clearId}-${i}`} classId={r} size={14} />
                              ))}
                            </div>
                            <span className="text-xs font-extrabold font-mono-num text-[#B9D86A]">
                              {formatSec(entry.clearTimeSec)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {hubTab === 'synergy' && (
                <div className="space-y-3 overflow-y-auto">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(['knight', 'cleric', 'assassin', 'sorcerer'] as CoopRoleId[]).map((id) => {
                      const prof = CLASS_SYNERGY_PROFILES[id];
                      return (
                        <div
                          key={id}
                          className={`p-2.5 rounded-xl bg-[#0E131D] border ${ROLE_BORDER_CLASS[id]} space-y-1`}
                        >
                          <div className="flex items-center gap-1.5">
                            <ClassLogo classId={id} size={17} />
                            <span className={`text-xs font-extrabold font-pixel ${ROLE_TEXT_CLASS[id]}`}>
                              {prof.name}
                            </span>
                            <span className="text-[11px] text-slate-400 font-semibold">
                              · {prof.roleTitle}
                            </span>
                          </div>
                          <p className="text-[11px] text-emerald-200/90 leading-snug">
                            <span className="font-bold">Strength:</span> {prof.strength}
                          </p>
                          <p className="text-[11px] text-rose-200/90 leading-snug">
                            <span className="font-bold">Weakness:</span> {prof.weakness}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-extrabold font-pixel text-amber-200">
                      Team Formation Bonuses
                    </div>
                    {TEAM_SYNERGY_BONUSES.map((b) => (
                      <div
                        key={b.id}
                        className="p-2 rounded-lg bg-[#0E131D] border border-slate-800 flex items-start justify-between gap-2 text-[11px]"
                      >
                        <div>
                          <span className="font-extrabold text-white">{b.name}</span>{' '}
                          <span className="text-slate-400 text-[10px]">({b.requirement})</span>
                          <div className="text-[11px] text-slate-300">{b.summary}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {room && room.status === 'lobby' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-8 space-y-3">
              <div className="rounded-2xl bg-[#131722] border border-slate-700 p-3.5 space-y-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3 flex-wrap">
                    <div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Room Code</div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-lg font-extrabold font-mono-num tracking-widest text-[#B9D86A]">
                          {room.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyCode(room.code)}
                          className="p-1.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-slate-200 hover:border-[#B9D86A]"
                          title="Copy invite link"
                        >
                          {copiedCode ? (
                            <Check className="w-3.5 h-3.5 text-emerald-300" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleLeave}
                      className="px-3 py-2 rounded-xl bg-[#1C2230] border border-slate-700 hover:border-rose-400 text-xs font-bold text-slate-200"
                    >
                      Leave
                    </button>
                    {isHost ? (
                      <button
                        type="button"
                        onClick={() => sendWs({ type: 'room:start' })}
                        className="px-4 py-2 rounded-xl bg-[#B9D86A] hover:brightness-105 text-[#0B0E14] text-xs font-extrabold font-pixel inline-flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Start ({room.players.length}/4)</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => sendWs({ type: 'room:ready', ready: !me?.ready })}
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold font-pixel ${
                          me?.ready
                            ? 'bg-emerald-400 text-[#0B0E14]'
                            : 'bg-amber-400 text-[#0B0E14]'
                        }`}
                      >
                        {me?.ready ? 'Ready!' : 'Ready Up'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 space-y-2">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    Target Encounter
                  </div>
                  {isHost ? (
                    <div className="space-y-2">
                      <CoopEncounterDropdown
                        value={room.bossId}
                        difficulty={activeDifficulty}
                        bossAccessMap={bossAccessMap}
                        onChange={handleLobbyEncounterChange}
                      />
                      {currentBossDef.category === 'gear_dungeon' &&
                        currentBossDef.supportedDifficulties && (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {currentBossDef.supportedDifficulties.map((d) => {
                              const dScale = getCoopDifficultyScaling(currentBossDef, d);
                              const diffUnlocked = isDifficultyUnlockedForBoss(currentBossDef, d);
                              const isSel = activeDifficulty === d;
                              return (
                                <button
                                  key={d}
                                  type="button"
                                  disabled={!diffUnlocked}
                                  onClick={() =>
                                    sendWs({ type: 'room:setDifficulty', difficulty: d })
                                  }
                                  className={`px-3 py-1 rounded-lg border text-[11px] font-extrabold transition inline-flex items-center gap-1.5 ${
                                    !diffUnlocked
                                      ? 'bg-[#0B0E14] border-slate-800 text-slate-600 cursor-not-allowed'
                                      : isSel
                                      ? d === 'insane'
                                        ? 'bg-rose-600 border-rose-300 text-white'
                                        : d === 'hard'
                                        ? 'bg-fuchsia-600 border-fuchsia-300 text-white'
                                        : 'bg-amber-400 border-amber-200 text-[#0B0E14]'
                                      : 'bg-[#0B0E14] border-slate-700 text-slate-300 hover:border-slate-500'
                                  }`}
                                >
                                  <span>{dScale.label}</span>
                                  <span className="font-mono-num text-[10px] opacity-85">
                                    Lv.{dScale.level}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#0B0E14] border border-slate-800 px-3 py-2 flex items-center justify-between gap-2 flex-wrap">
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-white truncate">
                          {currentBossDef.title}
                          {currentBossDef.category === 'gear_dungeon'
                            ? ` (${activeDiffScale.label})`
                            : ''}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono-num">
                          {activeDiffScale.bossName} · Lv.{soloBossDisplay.level}
                        </div>
                      </div>
                      <PowerBadge
                        power={soloBossDisplay.recommendedCp}
                        iconSize={11}
                        label="Recommended Power"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 flex-wrap text-[11px] text-slate-300 font-mono-num">
                    <span>
                      {currentBossDef.category === 'gear_dungeon'
                        ? `${currentBossDef.totalStages ?? 8} Stages`
                        : `${currentBossDef.waves.length} Waves`}{' '}
                      · Boss HP {formatCompact(soloBossDisplay.hp)} · ATK{' '}
                      {formatCompact(soloBossDisplay.atk)} · Lv.{soloBossDisplay.level}
                    </span>
                    <CoopRewardChips bossDef={currentBossDef} rewards={exactRewards} compact />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const p = room.players[slotIdx];
                  if (!p) {
                    return (
                      <div
                        key={slotIdx}
                        className="min-h-[96px] rounded-2xl border-2 border-dashed border-slate-800 bg-[#0E131D]/60 flex flex-col items-center justify-center text-slate-500 text-xs gap-1"
                      >
                        <Users className="w-5 h-5 opacity-60" />
                        <span className="font-semibold">Open Slot {slotIdx + 1}</span>
                        <span className="text-[11px]">Share code {room.code} to invite</span>
                      </div>
                    );
                  }
                  const prof = CLASS_SYNERGY_PROFILES[p.role];
                  return (
                    <div
                      key={p.id}
                      className={`rounded-2xl bg-[#131722] border-2 ${ROLE_BORDER_CLASS[p.role]} p-3 flex items-center gap-3`}
                    >
                      <div className="w-14 h-14 rounded-xl bg-[#0B0E14] border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                        <HeroSprite
                          heroClass={p.heroClass}
                          gender={p.heroGender}
                          ascendedClass={p.ascendedClass}
                          outfitId={p.outfitId}
                          size={52}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {p.isHost && <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                          <span className="text-xs font-extrabold font-pixel text-white truncate">
                            {p.displayName}
                          </span>
                          {p.id === clientId && (
                            <span className="text-[10px] font-bold text-[#B9D86A]">(You)</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <ClassLogo classId={p.role} size={14} />
                          <span className={`text-[11px] font-bold ${ROLE_TEXT_CLASS[p.role]}`}>
                            {prof.name}
                          </span>
                          <span className="text-[10px] text-slate-400">· {prof.shortTag}</span>
                        </div>
                        <div className="text-[11px] font-mono-num text-slate-400 mt-0.5 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5">
                            <span>Lv.{p.level}</span>
                            <PowerBadge power={p.combatPower} iconSize={10} label="Power" />
                          </span>
                          <span
                            className={`font-extrabold ${
                              p.isHost || p.ready ? 'text-emerald-300' : 'text-amber-300'
                            }`}
                          >
                            {p.isHost ? 'HOST' : p.ready ? 'READY' : 'WAITING'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-2xl bg-[#131722] border border-slate-700 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold font-pixel text-emerald-200 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>Active Team Synergies ({room.activeSynergies.length}/5)</span>
                  </span>
                </div>
                {room.activeSynergies.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {room.activeSynergies.map((b) => (
                      <div
                        key={b.id}
                        className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-400/40 text-[11px]"
                      >
                        <div className="font-extrabold text-emerald-200">{b.name}</div>
                        <div className="text-slate-300">{b.summary}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    Pair Knight, Cleric, Assassin, and Sorcerer roles to unlock party synergies.
                  </p>
                )}
                {missingTips.length > 0 && (
                  <div className="pt-1 border-t border-slate-800 space-y-0.5">
                    {missingTips.slice(0, 3).map((tip) => (
                      <div key={tip} className="text-[11px] text-amber-200/85">
                        • {tip}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#131722] border border-slate-700 p-3 flex flex-col h-[360px] lg:h-auto lg:min-h-[420px]">
              <div className="text-xs font-extrabold font-pixel text-slate-200 flex items-center gap-1.5 pb-2 border-b border-slate-800">
                <MessageSquare className="w-3.5 h-3.5 text-sky-300" />
                <span>Party Chat</span>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto py-2 space-y-1.5 text-xs">
                {chatList.length === 0 ? (
                  <div className="text-[11px] text-slate-500 text-center py-8">
                    Coordinate roles and stun-break ultimates with your squad.
                  </div>
                ) : (
                  chatList.map((m) => (
                    <div key={m.id} className="leading-snug break-words">
                      <span className={`font-extrabold ${ROLE_TEXT_CLASS[m.role]}`}>
                        {m.senderName}:
                      </span>{' '}
                      <span className="text-slate-200">{m.text}</span>
                    </div>
                  ))
                )}
                <div ref={chatEndRef} />
              </div>
              <form
                onSubmit={handleSendChat}
                className="flex items-center gap-1.5 pt-2 border-t border-slate-800"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value.slice(0, 180))}
                  placeholder="Say something..."
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-400"
                />
                <button
                  type="submit"
                  className="p-2 rounded-lg bg-sky-400 text-[#0B0E14] hover:brightness-105 shrink-0"
                  aria-label="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        )}

        {room && room.status !== 'lobby' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-8 space-y-3">
              {room.status === 'map' && room.dungeon && (
                <CoopDungeonMapPanel
                  room={room}
                  dungeon={room.dungeon}
                  bossDef={currentBossDef}
                  clientId={clientId}
                  isHost={isHost}
                  onVoteNode={handleVoteNode}
                  onEnterVotedNode={handleEnterVotedNode}
                  onFinishDungeon={handleFinishDungeon}
                  onLeave={handleLeave}
                />
              )}

              {room.status === 'relic' && room.dungeon && (
                <CoopDungeonRelicPanel
                  room={room}
                  dungeon={room.dungeon}
                  clientId={clientId}
                  onPickRelic={handlePickRelic}
                />
              )}

              {(room.status === 'active' || !room.dungeon || room.enemies.length > 0) &&
                room.status !== 'map' &&
                room.status !== 'relic' && (
                  <CoopArenaStage
                    room={room}
                    clientId={clientId}
                    me={me}
                    currentBossDef={currentBossDef}
                    aliveEnemies={aliveEnemies}
                    activeVfx={activeVfx}
                    nowTs={burstNowTs}
                    onLeave={handleLeave}
                    onTargetEnemy={handleTargetEnemy}
                    onRevivePlayer={handleRevivePlayer}
                  />
                )}

              {me && room.status === 'active' && (
                <CoopActionBar
                  me={me}
                  speedMult={room.speedMult}
                  skillLevels={state.skillLevels}
                  skillRarities={state.skillRarities}
                  skillStars={state.skillStars}
                  downedAllies={downedAllies}
                  onSetTactic={handleSetTactic}
                  onCast={handleCast}
                  onGuard={handleGuard}
                  onTaunt={handleTaunt}
                  onRevive={handleRevivePlayer}
                />
              )}

              {(room.status === 'victory' || room.status === 'defeat') && (
                <div
                  className={`rounded-2xl border-2 p-4 space-y-3 ${
                    room.status === 'victory'
                      ? 'bg-emerald-950/35 border-[#B9D86A]'
                      : 'bg-rose-950/35 border-rose-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-extrabold font-pixel text-white">
                          {room.status === 'victory' ? 'Expedition Cleared!' : 'Party Defeated'}
                        </h3>
                        {room.status === 'victory' && room.dungeon?.rankBreakdown && (
                          <span
                            className="px-2 py-0.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-xs font-extrabold font-pixel"
                            style={{ color: room.dungeon.rankBreakdown.color }}
                          >
                            Rank {room.dungeon.rankBreakdown.rank} ·{' '}
                            {room.dungeon.rankBreakdown.title}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-300 font-mono-num">
                        {currentBossDef.title}
                        {currentBossDef.category === 'gear_dungeon'
                          ? ` (${activeDiffScale.label})`
                          : ''}{' '}
                        ·{' '}
                        {room.dungeon
                          ? `Stage ${room.dungeon.maxClearedStageNum}/${room.dungeon.totalStages} · `
                          : ''}
                        Time {formatSec(room.elapsedSec)} · {room.players.length}/4 Party
                        {room.dungeon && room.dungeon.highRiskClears > 0
                          ? ` · ${room.dungeon.highRiskClears} High-Risk Spoils`
                          : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {room.status === 'victory' && room.clearId && (
                        <>
                          <button
                            type="button"
                            disabled={claimedClearIds.includes(room.clearId)}
                            onClick={() => onClaimRewards(room.clearId!, exactRewards)}
                            className="px-3.5 py-2 rounded-xl bg-[#B9D86A] disabled:bg-slate-700 disabled:text-slate-300 text-[#0B0E14] text-xs font-extrabold"
                          >
                            {claimedClearIds.includes(room.clearId)
                              ? 'Rewards Claimed'
                              : 'Claim Rewards'}
                          </button>
                          {user && (
                            <button
                              type="button"
                              disabled={
                                submittingClear || submittedClearIds.includes(room.clearId)
                              }
                              onClick={() => void handleRecordClear()}
                              className="px-3 py-2 rounded-xl bg-amber-400 disabled:bg-slate-700 disabled:text-slate-300 text-[#0B0E14] text-xs font-extrabold inline-flex items-center gap-1"
                            >
                              <Trophy className="w-3.5 h-3.5" />
                              <span>
                                {submittedClearIds.includes(room.clearId)
                                  ? 'Recorded'
                                  : submittingClear
                                  ? 'Saving...'
                                  : 'Record Clear'}
                              </span>
                            </button>
                          )}
                        </>
                      )}
                      {isHost && (
                        <button
                          type="button"
                          onClick={() => sendWs({ type: 'room:returnLobby' })}
                          className="px-3 py-2 rounded-xl bg-sky-400 text-[#0B0E14] text-xs font-extrabold"
                        >
                          Back to Lobby
                        </button>
                      )}
                    </div>
                  </div>

                  {room.status === 'victory' && (
                    <div className="bg-[#0B0E14]/60 rounded-xl px-3 py-2">
                      <CoopRewardChips bossDef={currentBossDef} rewards={exactRewards} />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] font-mono-num">
                    {room.players.map((p) => (
                      <div
                        key={p.id}
                        className="p-2 rounded-lg bg-[#0B0E14]/70 border border-slate-800 flex items-center justify-between gap-2"
                      >
                        <span className="font-bold text-white truncate">
                          {p.displayName} ({CLASS_SYNERGY_PROFILES[p.role].name})
                        </span>
                        <span className="text-slate-300 shrink-0">
                          {formatCompact(p.stats.damageDealt)} DMG · {formatCompact(p.stats.healingDone)} HEAL · {formatCompact(p.stats.damageBlocked)} BLK
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <CoopSidePanel
              recentEvents={room.recentEvents}
              chat={chatList}
              sideTab={sideTab}
              onChangeSideTab={setSideTab}
              chatInput={chatInput}
              onChangeChatInput={setChatInput}
              onSendChat={handleSendChat}
              chatEndRef={chatEndRef}
            />
          </div>
        )}
      </div>
    </div>
  );
};
