import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  Flame,
  History,
  Loader2,
  Lock,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Act2AscensionId, EquipSlot, GameState, GearItem, HeroClassId, HeroGender } from '../types/game';
import { hasAetherisUnlocked, hasTerravoraUnlocked, isPrologueCleared } from '../data/gameData';
import {
  COMPANION_NAME,
  STORY_BEATS,
  StoryBeatDef,
  StoryChoiceOption,
  StoryDialogueLine,
  StoryPortraitId,
  getHeroStoryText,
} from '../data/storyData';
import { CompanionSprite } from './GameArt';
import { CutsceneCanvas } from './CutsceneCanvas';
import { PixelPortraitBust } from './PixelCutsceneArt';
import { ContinentCrestLogo } from './PixelGuideLogos';
import {
  computeStoryVoiceKey,
  resolveStoryVoiceSpec,
} from '../../shared/storyVoiceCast';

const AUTO_ADVANCE_PAUSE_MS = 3200;
const AUTO_ADVANCE_AFTER_VOICE_MS = 450;
const VOICE_PREF_KEY = 'pixel_realms_story_voice';
const MAX_CLIENT_VOICE_CACHE = 100;

type VoiceStatus = 'idle' | 'loading' | 'playing' | 'error' | 'blocked';

interface StoryVoicePayload {
  text: string;
  speaker: string;
  name: string;
  portrait?: string;
  expression?: string;
  heroGender: HeroGender;
}

const storyVoiceUrlCache = new Map<string, string>();
const storyVoiceInFlight = new Map<string, Promise<string>>();
let staticVoiceManifestPromise: Promise<Record<string, string>> | null = null;
let staticVoiceManifest: Record<string, string> = {};
let voiceQuotaPaused = false;

function getVoiceCacheKey(p: StoryVoicePayload): string {
  return computeStoryVoiceKey(p);
}

function loadStaticVoiceManifest(): Promise<Record<string, string>> {
  if (!staticVoiceManifestPromise) {
    staticVoiceManifestPromise = fetch('/voice/manifest.json', { cache: 'no-cache' })
      .then(async (res) => {
        if (!res.ok) return {};
        const data = (await res.json()) as unknown;
        if (data && typeof data === 'object' && !Array.isArray(data)) {
          staticVoiceManifest = data as Record<string, string>;
          return staticVoiceManifest;
        }
        return {};
      })
      .catch(() => ({}));
  }
  return staticVoiceManifestPromise;
}

function cacheVoiceUrl(key: string, url: string): void {
  if (storyVoiceUrlCache.has(key)) {
    storyVoiceUrlCache.delete(key);
  }
  storyVoiceUrlCache.set(key, url);
  while (storyVoiceUrlCache.size > MAX_CLIENT_VOICE_CACHE) {
    const oldestKey = storyVoiceUrlCache.keys().next().value;
    if (!oldestKey) break;
    const oldUrl = storyVoiceUrlCache.get(oldestKey);
    storyVoiceUrlCache.delete(oldestKey);
    if (oldUrl && oldUrl.startsWith('blob:')) URL.revokeObjectURL(oldUrl);
  }
}

async function fetchStoryVoiceUrl(
  payload: StoryVoicePayload,
  isPrefetch = false
): Promise<string> {
  const key = getVoiceCacheKey(payload);
  const cached = storyVoiceUrlCache.get(key);
  if (cached) {
    storyVoiceUrlCache.delete(key);
    storyVoiceUrlCache.set(key, cached);
    return cached;
  }

  // 1. Prefer static pre-baked files in /voice/ (instant, zero API call).
  const manifest = await loadStaticVoiceManifest();
  const staticUrl = manifest[key];
  if (staticUrl) {
    cacheVoiceUrl(key, staticUrl);
    return staticUrl;
  }

  if (isPrefetch && voiceQuotaPaused) {
    throw new Error('Prefetch paused after quota limit.');
  }

  const existing = storyVoiceInFlight.get(key);
  if (existing) return existing;

  // 2. Fallback to /api/story-tts (checks server disk cache, then Gemini TTS and saves permanently).
  const promise = (async () => {
    const res = await fetch('/api/story-tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      let message = `Voiceover failed (HTTP ${res.status})`;
      try {
        const data = (await res.json()) as { error?: string; quotaExceeded?: boolean };
        if (data?.error) message = data.error;
        if (res.status === 429 || data?.quotaExceeded) {
          voiceQuotaPaused = true;
        }
      } catch {
        if (res.status === 429) voiceQuotaPaused = true;
      }
      throw new Error(message);
    }
    const savedStaticUrl = res.headers.get('X-TTS-Url');
    if (savedStaticUrl) {
      staticVoiceManifest[key] = savedStaticUrl;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    cacheVoiceUrl(key, url);
    return url;
  })().finally(() => {
    storyVoiceInFlight.delete(key);
  });

  storyVoiceInFlight.set(key, promise);
  return promise;
}

function readStoredVoicePref(): boolean {
  try {
    return window.localStorage.getItem(VOICE_PREF_KEY) !== '0';
  } catch {
    return true;
  }
}

const PORTRAIT_BY_SPEAKER: Record<string, StoryPortraitId> = {
  narrator: 'narrator',
  hero: 'hero',
  vesper: 'vesper',
  vance: 'vance',
  rowan: 'rowan',
  lyra: 'lyra',
  garrik: 'garrik',
  npc: 'orlov',
  malakor: 'malakor',
  enemy: 'siegebreaker',
};

const SPEAKER_ACCENT: Record<string, string> = {
  hero: 'text-[#B9D86A] border-[#B9D86A]/45 bg-[#1B2614]',
  vesper: 'text-amber-300 border-amber-400/45 bg-[#231B12]',
  vance: 'text-sky-300 border-sky-400/45 bg-[#101F33]',
  rowan: 'text-cyan-300 border-cyan-400/45 bg-[#0E222D]',
  lyra: 'text-blue-200 border-blue-400/45 bg-[#131F38]',
  garrik: 'text-orange-300 border-orange-400/45 bg-[#261810]',
  npc: 'text-slate-200 border-slate-400/45 bg-[#1C212E]',
  malakor: 'text-fuchsia-300 border-fuchsia-500/50 bg-[#1F122B]',
  enemy: 'text-rose-300 border-rose-500/50 bg-[#2A1118]',
  narrator: 'text-amber-200 border-slate-600/60 bg-[#141926]',
};

export const StoryBeatModal: React.FC<{
  beat: StoryBeatDef;
  heroClass: HeroClassId;
  heroGender?: HeroGender;
  heroName?: string;
  ascendedClass?: Act2AscensionId | null;
  outfitId: string;
  equipped?: Partial<Record<EquipSlot, GearItem | null>>;
  onComplete: () => void;
}> = ({ beat, heroClass, heroGender = 'boy', heroName, onComplete }) => {
  const [timeline, setTimeline] = useState<StoryDialogueLine[]>(beat.lines);
  const [lineIdx, setLineIdx] = useState(0);
  const [autoMode, setAutoMode] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [pickedChoiceAt, setPickedChoiceAt] = useState<Record<number, string>>({});
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(readStoredVoicePref);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceFinishedKey, setVoiceFinishedKey] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playTokenRef = useRef(0);

  const stopVoice = useCallback(() => {
    playTokenRef.current += 1;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setVoiceStatus('idle');
    setVoiceError(null);
  }, []);

  const toggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(VOICE_PREF_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    setTimeline(beat.lines);
    setLineIdx(0);
    setAutoMode(false);
    setShowLog(false);
    setPickedChoiceAt({});
    stopVoice();
  }, [beat.id, beat.lines, stopVoice]);

  useEffect(() => {
    return () => {
      stopVoice();
    };
  }, [stopVoice]);

  const currentLine = timeline[Math.min(lineIdx, timeline.length - 1)];
  const currentLineKey = `${beat.id}:${lineIdx}`;
  const fullText = useMemo(
    () => getHeroStoryText(currentLine, heroClass),
    [currentLine, heroClass]
  );
  const hasUnansweredChoices =
    Boolean(currentLine.choices?.length) && !pickedChoiceAt[lineIdx];
  const isLast = lineIdx >= timeline.length - 1 && !hasUnansweredChoices;

  const buildVoicePayload = useCallback(
    (line: StoryDialogueLine): StoryVoicePayload | null => {
      const text = getHeroStoryText(line, heroClass).trim();
      if (!text) return null;
      return {
        text,
        speaker: line.speaker,
        name: line.name,
        portrait: line.portrait ?? PORTRAIT_BY_SPEAKER[line.speaker] ?? 'hero',
        expression: line.expression,
        heroGender,
      };
    },
    [heroClass, heroGender]
  );

  const playLineVoice = useCallback(
    async (line: StoryDialogueLine, lineKey: string, isManualReplay = false) => {
      const payload = buildVoicePayload(line);
      if (!payload) {
        stopVoice();
        return;
      }

      stopVoice();
      const token = playTokenRef.current;
      const cachedKey = getVoiceCacheKey(payload);
      const isInstant =
        storyVoiceUrlCache.has(cachedKey) || Boolean(staticVoiceManifest[cachedKey]);
      if (!isInstant) {
        setVoiceStatus('loading');
      }
      setVoiceError(null);
      setVoiceFinishedKey(null);

      try {
        const url = await fetchStoryVoiceUrl(payload, false);
        if (playTokenRef.current !== token) return;

        const audio = new Audio(url);
        audio.preload = 'auto';
        audioRef.current = audio;

        audio.onended = () => {
          if (playTokenRef.current !== token) return;
          audioRef.current = null;
          setVoiceStatus('idle');
          if (!isManualReplay) {
            setVoiceFinishedKey(lineKey);
          }
        };

        audio.onerror = () => {
          if (playTokenRef.current !== token) return;
          audioRef.current = null;
          setVoiceStatus('error');
          setVoiceError('Could not play voiceover audio.');
        };

        await audio.play();
        if (playTokenRef.current !== token) {
          audio.pause();
          return;
        }
        setVoiceStatus('playing');
      } catch (err: unknown) {
        if (playTokenRef.current !== token) return;
        const name = (err as { name?: string })?.name ?? '';
        if (name === 'NotAllowedError') {
          setVoiceStatus('blocked');
          setVoiceError(null);
        } else {
          setVoiceStatus('error');
          setVoiceError(
            err instanceof Error ? err.message : 'Voiceover unavailable.'
          );
        }
      }
    },
    [buildVoicePayload, stopVoice]
  );

  // Trigger voiceover on each line + silently prefetch the next line
  useEffect(() => {
    if (!voiceEnabled || showLog) {
      stopVoice();
      return;
    }

    void playLineVoice(currentLine, currentLineKey, false);

    const nextLine = timeline[lineIdx + 1];
    if (nextLine && !voiceQuotaPaused) {
      const nextPayload = buildVoicePayload(nextLine);
      if (nextPayload) {
        const nextKey = getVoiceCacheKey(nextPayload);
        if (!storyVoiceUrlCache.has(nextKey) && !staticVoiceManifest[nextKey]) {
          fetchStoryVoiceUrl(nextPayload, true).catch(() => {
            // Prefetch failures are ignored until that line is active
          });
        }
      }
    }
  }, [
    beat.id,
    lineIdx,
    currentLineKey,
    voiceEnabled,
    showLog,
    currentLine,
    timeline,
    playLineVoice,
    buildVoicePayload,
    stopVoice,
  ]);

  const handleReplayVoice = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!voiceEnabled) {
        try {
          window.localStorage.setItem(VOICE_PREF_KEY, '1');
        } catch {
          // Ignore storage errors
        }
        setVoiceEnabled(true);
        return;
      }
      void playLineVoice(currentLine, currentLineKey, true);
    },
    [voiceEnabled, playLineVoice, currentLine, currentLineKey]
  );

  const handleAdvance = useCallback(() => {
    if (showLog) {
      setShowLog(false);
      return;
    }
    if (hasUnansweredChoices) {
      return;
    }
    if (lineIdx < timeline.length - 1) {
      setLineIdx((i) => i + 1);
    } else {
      stopVoice();
      onComplete();
    }
  }, [showLog, hasUnansweredChoices, lineIdx, timeline.length, onComplete, stopVoice]);

  const handlePickChoice = useCallback(
    (choice: StoryChoiceOption) => {
      if (pickedChoiceAt[lineIdx]) return;
      setPickedChoiceAt((prev) => ({ ...prev, [lineIdx]: choice.id }));
      const inserted = choice.replyLines ?? [];
      setTimeline((prev) => [
        ...prev.slice(0, lineIdx + 1),
        ...inserted,
        ...prev.slice(lineIdx + 1),
      ]);
      setLineIdx((i) => i + 1);
    },
    [lineIdx, pickedChoiceAt]
  );

  // Optional Auto-Advance (waits for voiceover to finish when voice is active)
  useEffect(() => {
    if (!autoMode || hasUnansweredChoices || showLog) return;
    if (voiceEnabled && (voiceStatus === 'loading' || voiceStatus === 'playing')) {
      return;
    }
    const delay =
      voiceEnabled && voiceFinishedKey === currentLineKey
        ? AUTO_ADVANCE_AFTER_VOICE_MS
        : AUTO_ADVANCE_PAUSE_MS;
    const timer = window.setTimeout(() => {
      if (lineIdx < timeline.length - 1) {
        setLineIdx((i) => i + 1);
      } else {
        stopVoice();
        onComplete();
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [
    autoMode,
    hasUnansweredChoices,
    showLog,
    lineIdx,
    currentLineKey,
    timeline.length,
    onComplete,
    voiceEnabled,
    voiceStatus,
    voiceFinishedKey,
    stopVoice,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleAdvance();
      } else if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setAutoMode((v) => !v);
      } else if (e.key === 'v' || e.key === 'V') {
        e.preventDefault();
        toggleVoice();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (showLog) setShowLog(false);
        else {
          stopVoice();
          onComplete();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAdvance, onComplete, showLog, toggleVoice, stopVoice]);

  const activePortrait: StoryPortraitId =
    currentLine.portrait ?? PORTRAIT_BY_SPEAKER[currentLine.speaker] ?? 'hero';
  const secondaryPortrait: StoryPortraitId | undefined = currentLine.rightPortrait;
  const isEnemyPrimary =
    currentLine.speaker === 'enemy' ||
    activePortrait === 'malakor' ||
    activePortrait === 'siegebreaker' ||
    activePortrait === 'valkor' ||
    activePortrait === 'pyra' ||
    activePortrait === 'thalassa' ||
    activePortrait === 'dune_reaver' ||
    activePortrait === 'strait_breaker' ||
    activePortrait === 'stone_marshal' ||
    activePortrait === 'ironvein_warden' ||
    activePortrait === 'sunforge_archon' ||
    activePortrait === 'bramok' ||
    activePortrait === 'tide_harbor_captain' ||
    activePortrait === 'stormtalon_raider' ||
    activePortrait === 'aether_commander' ||
    activePortrait === 'gale_archon' ||
    activePortrait === 'solaris_praetor' ||
    activePortrait === 'storm_seraph' ||
    activePortrait === 'admiral_vael' ||
    activePortrait === 'zephyria' ||
    activePortrait === 'nyxor';

  const leftPortrait: StoryPortraitId = isEnemyPrimary
    ? secondaryPortrait ?? 'vesper'
    : activePortrait;
  const rightPortrait: StoryPortraitId | undefined = isEnemyPrimary
    ? activePortrait
    : secondaryPortrait;

  const leftActive = !isEnemyPrimary;
  const rightActive = isEnemyPrimary;
  const speakerBadgeCls =
    SPEAKER_ACCENT[currentLine.speaker] ?? SPEAKER_ACCENT.narrator;

  return (
    <div className="fixed inset-0 z-[85] bg-black/88 flex items-center justify-center p-2 sm:p-3 overflow-hidden">
      <div className="w-full max-w-3xl max-h-[92dvh] rounded-xl bg-[#070A12] border-2 border-[#05070B] pixel-panel overflow-hidden text-white shadow-2xl flex flex-col">
        {/* Top Scene Bar */}
        <div className="shrink-0 px-3 py-1.5 bg-[#0D111C] border-b border-slate-800/90 flex items-center justify-between gap-2">
          <div className="min-w-0 flex items-center gap-2 text-[11px] font-pixel">
            <span className="text-amber-300 font-bold truncate">
              {beat.title}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-slate-300 truncate">{beat.subtitle}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleVoice();
              }}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-bold transition ${
                voiceEnabled
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                  : 'bg-[#151C2C] border-slate-700 text-slate-400 hover:text-white'
              }`}
              title="Toggle Voiceover (V)"
            >
              {voiceEnabled ? (
                <Volume2 className="w-3 h-3" />
              ) : (
                <VolumeX className="w-3 h-3" />
              )}
              <span className="hidden sm:inline">
                {voiceEnabled ? 'Voice' : 'Muted'}
              </span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setAutoMode((v) => !v);
              }}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-bold transition ${
                autoMode
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                  : 'bg-[#151C2C] border-slate-700 text-slate-300 hover:text-white'
              }`}
              title="Toggle Auto-Play (A)"
            >
              {autoMode ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{autoMode ? 'Auto On' : 'Auto'}</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowLog((v) => !v);
              }}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-bold transition ${
                showLog
                  ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                  : 'bg-[#151C2C] border-slate-700 text-slate-300 hover:text-white'
              }`}
              title="Dialogue History"
            >
              <History className="w-3 h-3" />
              <span>Log</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stopVoice();
                setTimeline(beat.lines);
                setLineIdx(0);
                setPickedChoiceAt({});
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#151C2C] hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-slate-300 transition"
              title="Restart Scene"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stopVoice();
                onComplete();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#151C2C] hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-slate-300 hover:text-white transition"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Skip</span>
            </button>
          </div>
        </div>

        {/* Upper Pixel Cinema Stage + Portrait Bust Anchors */}
        <div className="relative shrink-0 w-full h-[32dvh] sm:h-[38dvh] min-h-[160px] max-h-[320px] bg-[#05070C] overflow-hidden">
          <CutsceneCanvas
            beat={beat}
            heroClass={heroClass}
            heroGender={heroGender}
            shotIndex={lineIdx}
            paused={showLog}
            activeFx={currentLine.fx}
          />

          {/* Pixel Character Portraits Anchored Over Lower Stage (omitted on Genesis narrator shots for unobstructed full-stage art) */}
          {!(beat.vignette === 'astralis_genesis' && currentLine.speaker === 'narrator') && (
          <div className="pointer-events-none absolute inset-x-3 sm:inset-x-5 bottom-2 flex items-end justify-between gap-4">
            <div className="hidden sm:block">
              <PixelPortraitBust
                portraitId={leftPortrait}
                expression={leftActive ? currentLine.expression : 'neutral'}
                heroClass={heroClass}
                heroGender={heroGender}
                lanternTone={beat.lanternTone}
                active={leftActive}
                talking={voiceStatus === 'playing' && leftActive}
                size={84}
              />
            </div>
            <div className="sm:hidden">
              <PixelPortraitBust
                portraitId={leftPortrait}
                expression={leftActive ? currentLine.expression : 'neutral'}
                heroClass={heroClass}
                heroGender={heroGender}
                lanternTone={beat.lanternTone}
                active={leftActive}
                talking={voiceStatus === 'playing' && leftActive}
                size={58}
              />
            </div>

            {rightPortrait && (
              <>
                <div className="hidden sm:block">
                  <PixelPortraitBust
                    portraitId={rightPortrait}
                    expression={rightActive ? currentLine.expression : 'neutral'}
                    heroClass={heroClass}
                    heroGender={heroGender}
                    lanternTone={beat.lanternTone}
                    active={rightActive}
                    talking={voiceStatus === 'playing' && rightActive}
                    flipX
                    size={84}
                  />
                </div>
                <div className="sm:hidden">
                  <PixelPortraitBust
                    portraitId={rightPortrait}
                    expression={rightActive ? currentLine.expression : 'neutral'}
                    heroClass={heroClass}
                    heroGender={heroGender}
                    lanternTone={beat.lanternTone}
                    active={rightActive}
                    talking={voiceStatus === 'playing' && rightActive}
                    flipX
                    size={58}
                  />
                </div>
              </>
            )}
          </div>
          )}

          {/* Optional Dialogue History Overlay */}
          {showLog && (
            <div className="absolute inset-0 bg-[#060912]/94 p-3.5 overflow-y-auto flex flex-col gap-2 z-20">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-extrabold font-pixel text-sky-300">
                  Scene Dialogue Log
                </span>
                <button
                  type="button"
                  onClick={() => setShowLog(false)}
                  className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Close</span>
                </button>
              </div>
              {timeline.slice(0, lineIdx + 1).map((entry, idx) => (
                <div key={idx} className="text-xs leading-relaxed">
                  <span className="font-bold font-pixel text-amber-300 mr-2">
                    {entry.speaker === 'hero' && heroName?.trim() ? heroName.trim() : entry.name}:
                  </span>
                  <span className="text-slate-200">
                    {getHeroStoryText(entry, heroClass)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Lower Full Pixel RPG Dialogue Box */}
        <div
          onClick={handleAdvance}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleAdvance();
            }
          }}
          className="relative bg-[#0B0F1A] border-t-2 border-slate-700/80 px-4 sm:px-5 py-2.5 sm:py-3.5 cursor-pointer select-none flex-1 min-h-0 overflow-y-auto flex flex-col justify-between gap-2.5"
        >
          <div>
            {/* Speaker Nameplate */}
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span
                className={`inline-block px-2.5 py-0.5 rounded border text-xs font-extrabold font-pixel tracking-wide ${speakerBadgeCls}`}
              >
                {currentLine.speaker === 'hero' && heroName?.trim()
                  ? heroName.trim()
                  : currentLine.name}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReplayVoice}
                  title={
                    (() => {
                      const voiceName = resolveStoryVoiceSpec({
                        speaker: currentLine.speaker,
                        name: currentLine.name,
                        portrait:
                          currentLine.portrait ??
                          PORTRAIT_BY_SPEAKER[currentLine.speaker] ??
                          'hero',
                        expression: currentLine.expression,
                        heroGender,
                      }).voice;
                      if (!voiceEnabled) {
                        return `Unmute & play voiceover (${voiceName})`;
                      }
                      if (voiceStatus === 'blocked') {
                        return `Tap to play voiceover (${voiceName})`;
                      }
                      return `Replay voice line · ${voiceName}`;
                    })()
                  }
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-bold transition ${
                    !voiceEnabled
                      ? 'border-slate-700 bg-[#141A29] text-slate-500 hover:text-slate-300'
                      : voiceStatus === 'playing'
                      ? 'border-amber-400/70 bg-amber-500/20 text-amber-200 animate-pulse'
                      : voiceStatus === 'loading'
                      ? 'border-sky-400/60 bg-sky-500/15 text-sky-200'
                      : voiceStatus === 'blocked'
                      ? 'border-amber-400/80 bg-amber-500/20 text-amber-200'
                      : voiceStatus === 'error'
                      ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                      : 'border-slate-700 bg-[#141A29] text-slate-300 hover:text-amber-200 hover:border-amber-400/60'
                  }`}
                >
                  {!voiceEnabled ? (
                    <VolumeX className="w-3 h-3" />
                  ) : voiceStatus === 'loading' ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Volume2 className="w-3 h-3" />
                  )}
                  <span className="hidden sm:inline">
                    {!voiceEnabled
                      ? 'Muted'
                      : voiceStatus === 'loading'
                      ? 'Voicing'
                      : voiceStatus === 'playing'
                      ? 'Speaking'
                      : voiceStatus === 'blocked'
                      ? 'Tap Play'
                      : 'Replay'}
                  </span>
                </button>
                <span className="text-[11px] font-mono-num text-slate-500">
                  Line {lineIdx + 1} / {timeline.length}
                </span>
              </div>
            </div>

            {/* Full Multi-Line Dialogue Text (Immediate Display) */}
            <p className="text-[13px] sm:text-sm text-slate-100 leading-relaxed font-medium min-h-[44px]">
              {fullText}
            </p>
          </div>

          {/* Interactive Dialogue Choices */}
          {hasUnansweredChoices && currentLine.choices && (
            <div
              className="flex flex-col gap-1.5 pt-1"
              onClick={(e) => e.stopPropagation()}
            >
              {currentLine.choices.map((choice, idx) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => handlePickChoice(choice)}
                  className="text-left px-3 py-1.5 rounded-lg bg-[#151D2E] hover:bg-[#1E2A42] border border-slate-600/80 hover:border-amber-300/80 text-xs sm:text-[13px] text-slate-100 hover:text-amber-100 transition flex items-start gap-2"
                >
                  <span className="font-pixel text-amber-300 shrink-0 mt-0.5">
                    {idx + 1}.
                  </span>
                  <span>{choice.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Footer Advance Prompt */}
          {!hasUnansweredChoices && (
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-800/70">
              <span className="text-[11px] text-slate-400 truncate">
                {voiceError ? (
                  <span className="text-rose-300">{voiceError}</span>
                ) : voiceStatus === 'blocked' && voiceEnabled ? (
                  <span className="text-amber-300">
                    Tap the speaker icon to start voiceover
                  </span>
                ) : isLast ? (
                  'Click Continue to proceed'
                ) : (
                  'Click or Space to continue (A: Auto · V: Voice)'
                )}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleAdvance();
                }}
                className="pixel-btn px-3.5 py-1.5 rounded-lg bg-[#B9D86A] border-2 border-[#05070B] text-[#05070B] text-xs font-extrabold font-pixel inline-flex items-center gap-1 shrink-0"
              >
                <span>{isLast ? 'Continue' : 'Next'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const ChronicleModal: React.FC<{
  state: GameState;
  onReplayBeat: (beat: StoryBeatDef) => void;
  onOpenAct1Guide?: () => void;
  onClose: () => void;
}> = ({ state, onReplayBeat, onOpenAct1Guide, onClose }) => {
  const seen = state.seenStoryBeats ?? [];
  const aetherUnlocked = hasAetherisUnlocked(state);
  const [filterAct, setFilterAct] = useState<'all' | 'prologue' | 'act1' | 'act2' | 'act3'>('all');
  const prologueCleared = isPrologueCleared(state);

  const isBeatUnlocked = (beat: StoryBeatDef): boolean => {
    if (seen.includes(beat.id)) return true;
    const hs = state.highestStage ?? 1;
    if (beat.id === 'prologue_0_genesis') return hs >= 1;
    if (beat.id === 'prologue_1_intro') return hs >= 1;
    if (beat.id === 'prologue_2_market') return hs >= 4;
    if (beat.id === 'prologue_3_courtyard') return hs >= 7;
    if (beat.id === 'prologue_4_outskirts') return hs >= 10;
    if (beat.id === 'prologue_5_port_pre') return hs >= 13;
    if (beat.id === 'prologue_5_port_post') {
      return hs >= 18 || state.liberatedNodes.includes('valenport_prologue');
    }
    if (beat.id === 'act1_i1_intro') return hs >= 18;
    if (beat.id === 'act1_smugglers_cove') {
      return state.liberatedNodes.includes('smugglers_cove') || hs >= 21;
    }
    if (beat.id === 'act1_coral_shrine') {
      return state.liberatedNodes.includes('shellcove') || hs >= 24;
    }
    if (beat.id === 'act1_i5_reef_post') {
      return hs >= 31 || state.liberatedNodes.includes('reef_trade_city');
    }
    if (beat.id === 'act1_cathedral') {
      return (
        (state.cathedralHighestFloor ?? 0) >= 1 ||
        state.liberatedNodes.includes('reedford') ||
        hs >= 36
      );
    }
    if (beat.id === 'act1_frostcrown_pre' || beat.id === 'act1_frostcrown_post') {
      return (
        Boolean(state.frostspireNormalCleared) ||
        state.liberatedNodes.includes('frostcrown_spire') ||
        state.liberatedNodes.includes('megacamp_eclipse')
      );
    }
    if (beat.id === 'act1_redhand_fortress') {
      return (
        state.liberatedNodes.includes('megacamp_redhand') ||
        (state.clearedOutposts ?? []).includes('megacamp_redhand') ||
        hs >= 44
      );
    }
    if (beat.id === 'act1_i13_pyra_pre') return hs >= 56;
    if (beat.id === 'act1_i13_pyra_post') {
      return state.liberatedNodes.includes('solstice_harbor');
    }
    if (beat.id === 'act1_malakor_escape') {
      return (
        (state.escapedOrderNodes ?? []).includes('harb_malakor') ||
        (state.defeatedOrderNodes ?? []).includes('harb_malakor') ||
        state.reclaimedContinents.includes('water')
      );
    }
    if (
      beat.id === 'act1_thalassa_pre' ||
      beat.id === 'act1_thalassa_post' ||
      beat.id === 'act1_epilogue_valenport'
    ) {
      return state.reclaimedContinents.includes('water');
    }
    if (beat.id === 'act2_ii1_landing') {
      return Boolean(state.terravoraUnlocked) && hs >= 57;
    }
    if (beat.id === 'act2_ii3_straitbreaker_pre') return hs >= 63;
    if (beat.id === 'act2_ii8_bastion_gate') return hs >= 80;
    if (beat.id === 'act2_ii15_marshal_pre') return hs >= 101;
    if (beat.id === 'act2_ii15_marshal_post') {
      return hs >= 106 || state.liberatedNodes.includes('ironroot_bastion');
    }
    if (beat.id === 'act1_cathedral_tower_open') {
      return (state.cathedralHighestFloor ?? 0) > 0 || state.discoveredLore.includes('glass_tide_cathedral');
    }
    if (beat.id === 'act2_ii21_cragspire_pre') return hs >= 121;
    if (beat.id === 'act2_mines_tower_open') {
      return (state.minesHighestSubFloor ?? 0) > 0 || state.discoveredLore.includes('terrav_mines');
    }
    if (beat.id === 'act2_ii24_sunforge_pre') return hs >= 132;
    if (beat.id === 'act2_ii25_bramok_pre') return hs >= 137;
    if (beat.id === 'act2_ii25_epilogue') {
      return (
        state.reclaimedContinents.includes('earth') ||
        state.liberatedNodes.includes('earth_harbinger') ||
        state.liberatedNodes.includes('split_mesa_crag')
      );
    }
    if (beat.id === 'act2_abyssal_maw_erratic') {
      return (
        state.reclaimedContinents.includes('earth') ||
        state.liberatedNodes.includes('earth_harbinger') ||
        state.liberatedNodes.includes('split_mesa_crag')
      );
    }
    if (beat.id === 'act2_nyxor_banished') {
      return (
        (state.abyssalAscentClears ?? 0) > 0 ||
        (state.defeatedOrderNodes ?? []).includes('god_nyxor')
      );
    }
    if (beat.id === 'act3_iii1_landing') {
      return aetherUnlocked && (state.liberatedNodes.includes('cloudrest_isle') || state.liberatedNodes.includes('zephyr_haven'));
    }
    if (beat.id === 'act3_azure_quay_pre') {
      return state.liberatedNodes.includes('azure_quay_city');
    }
    if (beat.id === 'act3_sky_pagoda_open') {
      return aetherUnlocked && (state.skyPagodaHighestTier ?? 0) > 0;
    }
    if (beat.id === 'act3_stormtalon_pre') {
      return state.clearedOutposts.includes('outpost_stormtalon') || state.liberatedNodes.includes('outpost_stormtalon');
    }
    if (beat.id === 'act3_ch2_cloudspire_pre' || beat.id === 'act3_cloudspire_post') {
      return state.liberatedNodes.includes('cloudspire_citadel');
    }
    if (beat.id === 'act3_ch3_halcyon_pre') {
      return state.liberatedNodes.includes('halcyon_crown') || state.liberatedNodes.includes('solaris_citadel');
    }
    if (beat.id === 'act3_solaris_pre') {
      return state.liberatedNodes.includes('solaris_citadel');
    }
    if (beat.id === 'act3_tempest_eyrie_pre') {
      return state.liberatedNodes.includes('tempest_eyrie');
    }
    if (beat.id === 'act3_armada_pre') {
      return state.clearedOutposts.includes('megacamp_tempest_armada') || state.liberatedNodes.includes('megacamp_tempest_armada');
    }
    if (
      beat.id === 'act3_ch4_zephyria_pre' ||
      beat.id === 'act3_ch4_zephyria_post' ||
      beat.id === 'act3_nyxor_tear_epilogue'
    ) {
      return (
        state.reclaimedContinents.includes('air') ||
        state.liberatedNodes.includes('air_harbinger') ||
        state.liberatedNodes.includes('fallen_aether_crown')
      );
    }
    return false;
  };

  const visibleBeats = STORY_BEATS.filter((b) => b.act !== 'act3' || aetherUnlocked);
  const entries = visibleBeats.filter(
    (b) => filterAct === 'all' || b.act === filterAct
  );
  const unlockedCount = visibleBeats.filter(isBeatUnlocked).length;

  return (
    <div className="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-3">
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-lg bg-[#101521] border-2 border-[#0B0E14] pixel-panel text-white overflow-hidden">
        <div className="px-4 py-3 bg-[#161D2D] border-b-2 border-[#0B0E14] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-4 h-4 text-amber-300" />
            <div>
              <h3 className="text-sm font-extrabold font-pixel text-amber-200">
                War Chronicle · Pixel Cutscenes
              </h3>
              <div className="text-[10px] text-slate-400">
                {COMPANION_NAME} · {unlockedCount}/{visibleBeats.length} Recorded
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Chronicle"
            className="w-8 h-8 rounded bg-[#0B0E14] border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Companion Banner & Act Tabs */}
        <div className="px-4 py-2.5 bg-[#0B0E17] border-b border-slate-800 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <CompanionSprite
              size={38}
              lanternTone={
                state.reclaimedContinents.includes('water')
                  ? 'violet'
                  : (state.highestStage ?? 1) >= 18
                  ? 'cyan'
                  : 'amber'
              }
            />
            <span className="text-xs text-slate-300">
              “I keep track of every wall we held, and every shadow that slipped past it.”
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {prologueCleared && onOpenAct1Guide && (() => {
              const terraUnlocked = hasTerravoraUnlocked(state);
              const guideLabel = aetherUnlocked
                ? 'Aetheris Guide'
                : terraUnlocked
                ? 'Terravora Guide'
                : 'Pelagos Guide';
              return (
                <button
                  type="button"
                  onClick={onOpenAct1Guide}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-[11px] font-extrabold whitespace-nowrap transition ${
                    aetherUnlocked
                      ? 'bg-sky-500/20 hover:bg-sky-500/30 border-sky-300/80 text-sky-100'
                      : terraUnlocked
                      ? 'bg-orange-500/20 hover:bg-orange-500/30 border-amber-400/60 text-amber-200'
                      : 'bg-sky-500/20 hover:bg-sky-500/30 border-sky-400/60 text-sky-200'
                  }`}
                >
                  <ContinentCrestLogo
                    continent={aetherUnlocked ? 'aetheris' : terraUnlocked ? 'terravora' : 'pelagos'}
                    size={16}
                    framed={false}
                  />
                  <span>{guideLabel}</span>
                </button>
              );
            })()}
            <div className="inline-flex items-center gap-1 p-0.5 rounded bg-[#141A29] border border-slate-800">
              {(['all', 'prologue', 'act1', ...(hasTerravoraUnlocked(state) ? ['act2'] : []), ...(aetherUnlocked ? ['act3'] : [])] as Array<'all' | 'prologue' | 'act1' | 'act2' | 'act3'>).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterAct(tab)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap ${
                    filterAct === tab
                      ? 'bg-amber-400 text-[#0B0E14]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab === 'all'
                    ? 'All'
                    : tab === 'prologue'
                    ? 'Valenport'
                    : tab === 'act1'
                    ? 'Pelagos'
                    : tab === 'act2'
                    ? 'Terravora'
                    : 'Aetheris'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chronicle List */}
        <div className="p-4 overflow-y-auto flex flex-col gap-2.5">
          {entries.map((beat) => {
            const unlocked = isBeatUnlocked(beat);
            return (
              <div
                key={beat.id}
                className={`rounded-lg border p-3 flex items-start justify-between gap-3 ${
                  unlocked
                    ? 'bg-[#151B2A] border-slate-700'
                    : 'bg-[#0C1019] border-slate-800/80 opacity-60'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-bold font-pixel">
                    <span
                      className={
                        beat.act === 'prologue'
                          ? 'text-amber-300'
                          : beat.act === 'act1'
                          ? 'text-sky-300'
                          : beat.act === 'act3'
                          ? 'text-cyan-300'
                          : 'text-orange-300'
                      }
                    >
                      {unlocked ? beat.chronicleTitle : `${beat.title} · Sealed`}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                    {unlocked
                      ? beat.chronicleSummary
                      : 'Advance the campaign to record this scene.'}
                  </p>
                </div>
                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => onReplayBeat(beat)}
                    className="pixel-btn px-2.5 py-1.5 rounded bg-[#222B3F] hover:bg-slate-700 border border-[#0B0E14] text-[10px] font-extrabold font-pixel text-amber-200 inline-flex items-center gap-1 shrink-0"
                  >
                    <Play className="w-3 h-3" />
                    <span>Watch</span>
                  </button>
                ) : (
                  <Lock className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
